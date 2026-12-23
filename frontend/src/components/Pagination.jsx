import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const last = Math.min(totalPages, 10000); // backend rejects higher page numbers
  const numbers = [...new Set([1, page - 1, page, page + 1, last])]
    .filter((n) => n >= 1 && n <= last)
    .sort((a, b) => a - b);
  const cls = 'inline-flex size-11 items-center justify-center rounded-md border text-sm font-semibold disabled:opacity-40';

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <button type="button" className={`${cls} border-rule`} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        <ChevronLeft size={18} />
      </button>
      {numbers.map((n, i) => (
        <span key={n} className="flex items-center gap-2">
          {i > 0 && n - numbers[i - 1] > 1 && <span aria-hidden className="text-slate">…</span>}
          <button
            type="button"
            onClick={() => onChange(n)}
            aria-current={n === page ? 'page' : undefined}
            aria-label={`Page ${n}`}
            className={`${cls} ${n === page ? 'border-ink bg-ink text-white' : 'border-rule hover:border-ink'}`}
          >
            {n}
          </button>
        </span>
      ))}
      <button type="button" className={`${cls} border-rule`} disabled={page >= last} onClick={() => onChange(page + 1)} aria-label="Next page">
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}
