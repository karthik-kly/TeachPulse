import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import BookmarkButton from '../components/BookmarkButton.jsx';
import { Spinner } from '../components/Loading.jsx';
import NewsCard from '../components/NewsCard.jsx';
import { EmptyState, ErrorState } from '../components/States.jsx';
import Thumbnail from '../components/Thumbnail.jsx';
import useAsync from '../hooks/useAsync.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { getArticle, listNews } from '../services/newsService.js';
import { categoryByValue } from '../utils/categories.js';
import { excerpt, formatDate, safeUrl } from '../utils/format.js';

function Related({ article }) {
  const { slug, label } = categoryByValue(article.category);
  const { data } = useAsync((signal) => listNews({ category: slug, page: 1, limit: 5 }, signal), `${slug}:${article._id}`);
  const related = data?.articles.filter((a) => a._id !== article._id).slice(0, 4);
  if (!related?.length) return null; // optional section: stay quiet if it cannot load
  return (
    <section className="wrap mt-14">
      <h2 className="mb-5 border-b-2 border-ink pb-2 text-2xl font-extrabold">More in {label}</h2>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{related.map((a) => <NewsCard key={a._id} article={a} />)}</div>
    </section>
  );
}

export default function ArticlePage() {
  const { id } = useParams();
  const { data, error, loading, retry } = useAsync((signal) => getArticle(id, signal), id);
  const article = data?.article;
  useDocumentTitle(article?.title ?? 'Story');

  if (loading) return <Spinner label="Loading story" />;
  if (error) {
    return (
      <div className="wrap py-10">
        {error.status === 404 || error.status === 400 ? (
          <EmptyState title="Story not found">
            <p>It may have been removed, or the link is incomplete.</p>
            <Link to="/" className="btn-primary">See the latest news</Link>
          </EmptyState>
        ) : <ErrorState error={error} onRetry={retry} title="Could not load this story" />}
      </div>
    );
  }

  const category = categoryByValue(article.category);
  const url = safeUrl(article.originalUrl);
  const details = [
    ['Source', article.sourceName],
    ['Published', formatDate(article.publishedAt)],
    ['Author', article.author || 'Not provided'],
    ['Collected', formatDate(article.collectedAt)],
  ];

  return (
    <>
      <article className="wrap max-w-3xl py-8">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate hover:text-ink"><ArrowLeft size={16} aria-hidden />Latest news</Link>
        <p className="mt-4"><Link to={`/category/${category.slug}`} className="text-sm font-bold hover:underline" style={{ color: category.color }}>{category.label}</Link></p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight break-words sm:text-5xl sm:leading-[1.08]">{article.title}</h1>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-rule py-4 text-sm sm:grid-cols-4">
          {details.map(([term, value]) => (
            <div key={term} className="min-w-0"><dt className="text-slate">{term}</dt><dd className="font-semibold break-words">{value}</dd></div>
          ))}
        </dl>
        <Thumbnail article={article} eager className="mt-6 aspect-[16/9] rounded-lg" />
        <p className="mt-6 font-serif text-xl leading-relaxed break-words">
          {article.description ? excerpt(article.description, 400) : 'The publisher did not provide a summary.'}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Read the original article<ExternalLink size={18} aria-hidden /><span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
          <BookmarkButton article={article} withLabel />
        </div>
        <p className="mt-3 text-sm text-slate">The full story is on the publisher’s site.</p>
      </article>
      <Related article={article} />
    </>
  );
}
