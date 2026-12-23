import { Link } from 'react-router-dom';
import BookmarkButton from './BookmarkButton.jsx';
import Meta from './Meta.jsx';
import Thumbnail from './Thumbnail.jsx';
import { categoryByValue } from '../utils/categories.js';
import { excerpt } from '../utils/format.js';

export default function NewsCard({ article, showBookmark = true }) {
  const category = categoryByValue(article.category);
  return (
    <article className="relative flex flex-col overflow-hidden rounded-lg border border-rule bg-white transition-shadow hover:shadow-md">
      <Thumbnail article={article} className="aspect-[16/10]" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Meta article={article} />
        <h3 className="text-lg font-bold leading-snug break-words">
          <Link to={`/article/${article._id}`} className="cover-link hover:text-signal">{article.title}</Link>
        </h3>
        {article.description && <p className="line-clamp-3 font-serif leading-relaxed text-slate">{excerpt(article.description, 200)}</p>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-sm font-semibold" style={{ color: category.color }}>{category.label}</span>
          {showBookmark && <BookmarkButton article={article} />}
        </div>
      </div>
    </article>
  );
}
