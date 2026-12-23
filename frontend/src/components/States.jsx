import { CircleAlert, Newspaper } from 'lucide-react';

export function EmptyState({ title, children, icon: Icon = Newspaper }) {
  return (
    <div className="rounded-lg border border-dashed border-rule px-6 py-16 text-center">
      <Icon className="mx-auto text-slate" aria-hidden />
      <h2 className="mt-3 text-xl font-bold">{title}</h2>
      <div className="mx-auto mt-2 flex max-w-md flex-col items-center gap-4 font-serif text-slate">{children}</div>
    </div>
  );
}

export function ErrorState({ error, onRetry, title = 'Could not load this page' }) {
  return (
    <div role="alert" className="rounded-lg border border-alert/30 bg-red-50 px-6 py-12 text-center">
      <CircleAlert className="mx-auto text-alert" aria-hidden />
      <h2 className="mt-3 text-xl font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md font-serif text-slate">{error.message}</p>
      {onRetry && <button type="button" onClick={onRetry} className="btn-primary mt-5">Try again</button>}
    </div>
  );
}
