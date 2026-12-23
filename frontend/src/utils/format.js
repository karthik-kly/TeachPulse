export function formatDate(iso) {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return 'Date not provided';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

/** Short summary only, so long feed text never reproduces a publisher's article. */
export function excerpt(text = '', max = 320) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : max).replace(/[.,;:!?]$/, '')}…`;
}

/** Returns the URL only if it is http(s), so a bad feed value cannot run script. */
export function safeUrl(raw) {
  try {
    const url = new URL(raw);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function parsePage(value) {
  const n = /^\d+$/.test(value ?? '') ? Number(value) : 1;
  return n >= 1 && n <= 10000 ? n : 1;
}

/** /sources returns one row per name and type; the news filter matches by name only. */
export function mergeSources(rows) {
  const map = new Map();
  for (const { sourceName, articleCount } of rows) {
    const key = sourceName.toLowerCase();
    const entry = map.get(key) ?? { name: sourceName, count: 0 };
    entry.count += articleCount;
    map.set(key, entry);
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}
