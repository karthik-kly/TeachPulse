import useAsync from '../hooks/useAsync.js';
import { getSources } from '../services/newsService.js';
import { mergeSources } from '../utils/format.js';

export default function SourceFilter({ value, onChange }) {
  const { data, error, loading, retry } = useAsync((signal) => getSources(signal), 'sources');
  if (error) {
    return (
      <p className="text-sm text-alert" role="alert">
        Sources did not load. <button type="button" onClick={retry} className="font-semibold underline">Try again</button>
      </p>
    );
  }
  const sources = data ? mergeSources(data.sources) : [];
  const known = sources.find((s) => s.name.toLowerCase() === value.toLowerCase());
  return (
    <label className="flex w-full items-center gap-2 text-sm font-semibold sm:w-auto">
      Source
      <select className="field min-w-0 text-sm font-normal sm:w-64" value={known?.name ?? value} onChange={(e) => onChange(e.target.value)} disabled={loading}>
        <option value="">All sources</option>
        {value && !known && <option value={value}>{value}</option>}
        {sources.map((s) => <option key={s.name} value={s.name}>{s.name} ({s.count})</option>)}
      </select>
    </label>
  );
}
