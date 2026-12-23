import { useSearchParams } from 'react-router-dom';
import useAsync from '../hooks/useAsync.js';
import { listNews, searchNews } from '../services/newsService.js';
import { parsePage } from '../utils/format.js';
import FeaturedSection from './FeaturedSection.jsx';
import { CardSkeletons } from './Loading.jsx';
import NewsCard from './NewsCard.jsx';
import Pagination from './Pagination.jsx';
import SourceFilter from './SourceFilter.jsx';
import { EmptyState, ErrorState } from './States.jsx';

export const PAGE_SIZE = 12;

/** Shared listing for home, category and search. Page and source live in the URL. */
export default function ArticleFeed({ heading, category, q, featured = false, emptyTitle, emptyText }) {
  const [params, setParams] = useSearchParams();
  const page = parsePage(params.get('page'));
  const source = (params.get('source') ?? '').trim().slice(0, 200);
  const query = { category, q, source, page, limit: PAGE_SIZE };

  const { data, error, loading, retry } = useAsync(
    (signal) => (q ? searchNews(query, signal) : listNews(query, signal)),
    JSON.stringify(query)
  );

  const update = (changes) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next);
  };

  const articles = data?.articles ?? [];
  const total = data?.pagination.total ?? 0;

  // "Featured" is the newest story with a picture among the first few results.
  let lead = null;
  let rail = [];
  let rest = articles;
  if (featured && page === 1 && articles.length) {
    lead = articles.slice(0, 5).find((a) => a.imageUrl) ?? articles[0];
    const others = articles.filter((a) => a !== lead);
    rail = others.slice(0, 3);
    rest = others.slice(3);
  }

  return (
    <div className="wrap py-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold tracking-tight break-words">{heading}</h1>
          <p className="mt-1 h-5 text-sm text-slate" aria-live="polite">
            {data && `${total} ${total === 1 ? 'story' : 'stories'}${source ? ` from ${source}` : ''}`}
          </p>
        </div>
        <SourceFilter value={source} onChange={(value) => update({ source: value, page: null })} />
      </div>

      {loading && <CardSkeletons />}
      {error && <ErrorState error={error} onRetry={retry} title="Could not load stories" />}

      {data && articles.length === 0 && (
        total > 0 ? (
          <EmptyState title="There is no page this far">
            <button type="button" className="btn-primary" onClick={() => update({ page: null })}>Go to the first page</button>
          </EmptyState>
        ) : (
          <EmptyState title={source ? 'No stories from this source here' : emptyTitle}>
            <p>{source ? 'Choose another source, or show them all.' : emptyText}</p>
            {source && <button type="button" className="btn-primary" onClick={() => update({ source: null, page: null })}>Show all sources</button>}
          </EmptyState>
        )
      )}

      {lead && <FeaturedSection lead={lead} others={rail} />}
      {rest.length > 0 && (
        <section aria-label="Stories" className={lead ? 'pt-10' : ''}>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {rest.map((article) => <NewsCard key={article._id} article={article} />)}
          </div>
        </section>
      )}
      {data && (
        <Pagination page={page} totalPages={data.pagination.totalPages} onChange={(n) => update({ page: n > 1 ? String(n) : null })} />
      )}
    </div>
  );
}
