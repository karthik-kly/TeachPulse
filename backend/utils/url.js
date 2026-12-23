const TRACKING = /^(utm_.+|fbclid|gclid|dclid|msclkid|yclid|igshid|mc_cid|mc_eid|_ga|_hsenc|_hsmi)$/i;

/** Returns a canonical http(s) URL, or null if unusable. Used as the duplicate key. */
export function normalizeUrl(raw) {
  if (typeof raw !== 'string') return null;
  let url;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
  url.hash = '';
  const tracked = [...url.searchParams.keys()].filter((key) => TRACKING.test(key));
  tracked.forEach((key) => url.searchParams.delete(key));
  const result = url.toString();
  return result.length <= 2048 ? result : null;
}
