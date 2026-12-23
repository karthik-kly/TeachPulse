import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';

export const SEARCH_DELAY = 400;

/** Debounced: the URL (and so the request) changes only after typing pauses. */
export default function SearchBox() {
  const location = useLocation();
  const navigate = useNavigate();
  const onSearch = location.pathname === '/search';
  const urlQuery = onSearch ? new URLSearchParams(location.search).get('q') ?? '' : '';
  const [value, setValue] = useState(urlQuery);
  const sent = useRef(urlQuery);
  const timer = useRef(null);

  useEffect(() => {
    clearTimeout(timer.current); // a navigation cancels any pending search
    if (urlQuery !== sent.current) {
      sent.current = urlQuery;
      setValue(urlQuery);
    } else if (!onSearch) {
      sent.current = '';
      setValue('');
    }
  }, [location.key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => clearTimeout(timer.current), []);

  const run = (text) => {
    clearTimeout(timer.current);
    const q = text.trim();
    if (!q && !onSearch) return;
    if (q === sent.current && onSearch) return;
    sent.current = q;
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search', { replace: onSearch });
  };

  const change = (text) => {
    setValue(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => run(text), SEARCH_DELAY);
  };

  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); run(value); }} className="relative w-full">
      <Search size={18} aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate" />
      <input
        type="search"
        value={value}
        onChange={(e) => change(e.target.value)}
        maxLength={100}
        placeholder="Search stories"
        aria-label="Search stories"
        className="field px-10 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" onClick={() => { setValue(''); run(''); }} aria-label="Clear search" className="absolute top-0 right-0 flex size-11 items-center justify-center text-slate hover:text-ink">
          <X size={18} />
        </button>
      )}
    </form>
  );
}
