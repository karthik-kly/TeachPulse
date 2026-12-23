// GNews (https://docs.gnews.io) technology top headlines.
import { getNewsConfig } from '../config/news.js';
import { mockItems } from './mockNews.js';

const ENDPOINT = 'https://gnews.io/api/v4/top-headlines';
const ERRORS = {
  400: 'Bad request to GNews (check the key and parameters)',
  401: 'Invalid GNews API key',
  403: 'GNews daily quota or plan limit reached',
  429: 'GNews rate limit exceeded',
};

export const mapGNewsArticle = (a) => ({
  title: a.title,
  description: a.description || '',
  sourceName: a.source?.name || 'GNews',
  sourceType: 'api',
  originalUrl: a.url,
  imageUrl: a.image || null,
  author: null, // GNews does not supply authors
  publishedAt: a.publishedAt || null,
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchNewsApi({ config = getNewsConfig(), fetchImpl = fetch, delayMs = 1100 } = {}) {
  const report = { source: 'GNews', ok: true, fetched: 0 };

  if (!config.apiKey) {
    if (config.isProduction) {
      return { items: [], reports: [{ ...report, skipped: true, error: 'NEWS_API_KEY not set' }] };
    }
    const items = mockItems();
    return { items, reports: [{ source: 'MOCK (no NEWS_API_KEY)', ok: true, mock: true, fetched: items.length }] };
  }

  const items = [];
  let retried = false;
  for (let page = 1; page <= config.maxPages; page += 1) {
    const params = new URLSearchParams({
      category: 'technology', lang: 'en', max: String(config.pageSize), page: String(page), apikey: config.apiKey,
    });
    try {
      // Never log this URL or raw request errors: the URL holds the key.
      const res = await fetchImpl(`${ENDPOINT}?${params}`, { signal: AbortSignal.timeout(15000) });
      if (res.status === 429 && !retried) {
        retried = true;
        await sleep(delayMs);
        page -= 1;
        continue;
      }
      if (!res.ok) {
        report.ok = false;
        report.error = ERRORS[res.status] ?? `GNews error (HTTP ${res.status})`;
        break;
      }
      const body = await res.json();
      const articles = Array.isArray(body.articles) ? body.articles : [];
      items.push(...articles.map(mapGNewsArticle));
      if (articles.length < config.pageSize) break;
      if (page < config.maxPages) await sleep(delayMs); // free plan: 1 request per second
    } catch {
      report.ok = false;
      report.error = 'GNews request failed (network, timeout or invalid response)';
      break;
    }
  }
  report.fetched = items.length;
  return { items, reports: [report] };
}
