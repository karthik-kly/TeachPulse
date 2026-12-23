import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as bookmarkService from '../services/bookmarkService.js';
import LoginPrompt from '../components/LoginPrompt.jsx';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const BookmarkContext = createContext(null);
export const useBookmarks = () => useContext(BookmarkContext);

export function BookmarkProvider({ children }) {
  const { status, user } = useAuth();
  const toast = useToast();
  const [saved, setSaved] = useState(() => new Set());
  const [pending, setPending] = useState(() => new Set());
  const [loadingIds, setLoadingIds] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const owner = useRef(null); // drops replies that belong to a previous account
  owner.current = user?._id ?? null;
  const busy = useRef(new Set());

  useEffect(() => {
    setSaved(new Set());
    if (!user) return undefined;
    setPromptOpen(false);
    const controller = new AbortController();
    setLoadingIds(true);
    bookmarkService
      .listAllBookmarkIds(controller.signal)
      .then((ids) => !controller.signal.aborted && setSaved(new Set(ids)))
      .catch((e) => !controller.signal.aborted && e.status !== 401 && toast.error(`Could not load your bookmarks. ${e.message}`))
      .finally(() => !controller.signal.aborted && setLoadingIds(false));
    return () => {
      controller.abort();
      setLoadingIds(false);
    };
  }, [user?._id, toast]); // eslint-disable-line react-hooks/exhaustive-deps

  const mark = (id, on) =>
    setSaved((set) => {
      const next = new Set(set);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  /** Resolves true when the server now matches the requested state. */
  const setBookmark = useCallback(async (articleId, on) => {
    if (status !== 'authed') {
      setPromptOpen(true);
      return false;
    }
    if (busy.current.has(articleId)) return false;
    const account = owner.current;
    busy.current.add(articleId);
    setPending(new Set(busy.current));
    try {
      if (on) await bookmarkService.addBookmark(articleId);
      else await bookmarkService.removeBookmark(articleId);
      if (owner.current !== account) return false;
      mark(articleId, on);
      toast.success(on ? 'Saved to bookmarks' : 'Removed from bookmarks');
      return true;
    } catch (error) {
      if (owner.current !== account) return false;
      // Already in the requested state, for example changed in another tab.
      if ((on && error.status === 409) || (!on && error.status === 404)) {
        mark(articleId, on);
        toast.success(on ? 'Already in your bookmarks' : 'Already removed');
        return true;
      }
      if (error.status !== 401) toast.error(error.message);
      return false;
    } finally {
      busy.current.delete(articleId);
      setPending(new Set(busy.current));
    }
  }, [status, toast]);

  const value = useMemo(
    () => ({
      isSaved: (id) => saved.has(id),
      isPending: (id) => pending.has(id) || loadingIds || status === 'loading',
      setBookmark,
    }),
    [saved, pending, loadingIds, status, setBookmark]
  );

  return (
    <BookmarkContext.Provider value={value}>
      {children}
      <LoginPrompt open={promptOpen} onClose={() => setPromptOpen(false)} />
    </BookmarkContext.Provider>
  );
}
