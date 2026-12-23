import { formatDate } from '../utils/format.js';

export default function Meta({ article, className = '' }) {
  return (
    <p className={`flex flex-wrap items-baseline gap-x-3 text-sm text-slate ${className}`}>
      <span className="font-semibold text-ink">{article.sourceName}</span>
      <time dateTime={article.publishedAt ?? undefined}>{formatDate(article.publishedAt)}</time>
    </p>
  );
}
