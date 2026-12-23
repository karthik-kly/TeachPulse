import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bookmark, Trash2 } from 'lucide-react';
import { CardSkeletons } from '../components/Loading.jsx';
import NewsCard from '../components/NewsCard.jsx';
import Pagination from '../components/Pagination.jsx';
import { EmptyState, ErrorState } from '../components/States.jsx';
import { useBookmarks } from '../context/BookmarkContext.jsx';
import useAsync from '../hooks/useAsync.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { listBookmarks } from '../services/bookmarkService.js';
import { formatDate, parsePage } from '../utils/format.js';

export default function BookmarksPage() {
  useDocumentTitle('Bookmarks');
  const [params, setParams] = useSearchParams();
  const page = parsePage(params.get('page'));
  const { data, error, loading, retry } = useAsync((signal) => listBookmarks({ page, limit: 12 }, signal), String(page));
  const { isPending, setBookmark } = useBookmarks();
  const goTo = (n, replace = false) => setParams(n > 1 ? { page: String(n) } : {}, { replace });

  // Removing the last item on a page leaves it empty: step back.
  const pastEnd = data && data.bookmarks.length === 0 && data.pagination.total > 0;
  useEffect(() => {
    if (pastEnd) goTo(data.pagination.totalPages, true);
  }, [pastEnd]); // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async (articleId) => {
    if (await setBookmark(articleId, false)) retry(); // reload so paging stays correct
  };

  return (
    <div className="wrap py-8">
      <div className="mb-8 border-b-2 border-ink pb-4">
        <h1 className="text-3xl font-extrabold tracking-tight">Your bookmarks</h1>
        <p className="mt-1 h-5 text-sm text-slate">{data && `${data.pagination.total} saved`}</p>
      </div>
      {loading && <CardSkeletons count={4} />}
      {error && <ErrorState error={error} onRetry={retry} title="Could not load bookmarks" />}
      {data && data.pagination.total === 0 && (
        <EmptyState title="Nothing saved yet" icon={Bookmark}>
          <p>Use the bookmark icon on any story to keep it here.</p>
          <Link to="/" className="btn-primary">Browse the latest news</Link>
        </EmptyState>
      )}
      {data && data.bookmarks.length > 0 && (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.bookmarks.map(({ _id, articleId, createdAt, article }) => (
            <li key={_id} className="flex flex-col gap-2 [&>article]:flex-1">
              {article ? <NewsCard article={article} showBookmark={false} /> : (
                <div className="flex-1 rounded-lg border border-dashed border-rule p-5 font-serif text-slate">This story is no longer available.</div>
              )}
              <div className="flex items-center justify-between gap-2 text-sm text-slate">
                <span>Saved {formatDate(createdAt)}</span>
                <button type="button" onClick={() => remove(articleId)} disabled={isPending(articleId)} className="btn px-2 text-alert hover:bg-red-50">
                  <Trash2 size={16} aria-hidden />Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination page={page} totalPages={data.pagination.totalPages} onChange={goTo} />}
    </div>
  );
}
