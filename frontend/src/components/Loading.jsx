import { LoaderCircle } from 'lucide-react';

export function Spinner({ label = 'Loading' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-20 text-slate">
      <LoaderCircle className="animate-spin" aria-hidden />
      <span>{label}</span>
    </div>
  );
}

const Block = ({ className }) => <div className={`animate-pulse rounded bg-wash ${className}`} />;

export function CardSkeletons({ count = 8 }) {
  return (
    <div role="status" aria-label="Loading stories" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-lg border border-rule">
          <Block className="aspect-[16/10] rounded-none" />
          <div className="space-y-3 p-4">
            <Block className="h-3 w-1/2" />
            <Block className="h-5 w-full" />
            <Block className="h-5 w-3/4" />
            <Block className="h-3 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
