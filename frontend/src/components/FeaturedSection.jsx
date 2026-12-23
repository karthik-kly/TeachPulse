import { Link } from 'react-router-dom';
import BookmarkButton from './BookmarkButton.jsx';
import Meta from './Meta.jsx';
import Thumbnail from './Thumbnail.jsx';
import { excerpt } from '../utils/format.js';

/** Lead story plus a column of the next headlines. */
export default function FeaturedSection({ lead, others }) {
  return (
    <section aria-label="Top stories" className="grid gap-8 border-b border-rule pb-10 lg:grid-cols-12">
      <article className={`relative ${others.length ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
        <Thumbnail article={lead} eager className="aspect-[16/9] rounded-lg" />
        <div className="mt-4 flex items-start justify-between gap-4">
          <h2 className="max-w-3xl text-3xl font-extrabold leading-[1.1] tracking-tight break-words sm:text-4xl">
            <Link to={`/article/${lead._id}`} className="cover-link hover:text-signal">{lead.title}</Link>
          </h2>
          <BookmarkButton article={lead} />
        </div>
        {lead.description && <p className="mt-3 line-clamp-4 max-w-2xl font-serif text-lg leading-relaxed text-slate">{excerpt(lead.description, 240)}</p>}
        <Meta article={lead} className="mt-3" />
      </article>
      {others.length > 0 && (
        <div className="divide-y divide-rule lg:col-span-4 lg:border-l lg:border-rule lg:pl-8">
          {others.map((article) => (
            <article key={article._id} className="relative flex gap-4 py-4 first:pt-0">
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-bold leading-snug break-words">
                  <Link to={`/article/${article._id}`} className="cover-link hover:text-signal">{article.title}</Link>
                </h3>
                <Meta article={article} className="mt-2" />
              </div>
              <BookmarkButton article={article} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
