import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useBookmarks } from '../context/BookmarkContext.jsx';

export default function BookmarkButton({ article, withLabel = false }) {
  const { isSaved, isPending, setBookmark } = useBookmarks();
  const saved = isSaved(article._id);
  const Icon = saved ? BookmarkCheck : Bookmark;
  return (
    <button
      type="button"
      onClick={() => setBookmark(article._id, !saved)}
      disabled={isPending(article._id)}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : `${saved ? 'Remove bookmark' : 'Save'}: ${article.title}`}
      title={saved ? 'Remove bookmark' : 'Save'}
      className={withLabel
        ? 'btn-ghost'
        : `relative z-10 -m-2 inline-flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-wash disabled:opacity-50 ${saved ? 'text-signal' : 'text-slate'}`}
    >
      <Icon size={20} aria-hidden fill={saved ? 'currentColor' : 'none'} className={saved ? '[&>path:last-child]:stroke-white' : ''} />
      {withLabel && (saved ? 'Saved' : 'Save for later')}
    </button>
  );
}
