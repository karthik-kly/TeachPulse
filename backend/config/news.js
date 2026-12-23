// News settings, read lazily so services can be tested without MONGO_URI.
const int = (value, fallback, max) => {
  const n = Number.parseInt(value, 10);
  return Number.isInteger(n) && n > 0 ? Math.min(n, max) : fallback;
};

export const RSS_FEEDS = [
  { sourceName: 'TechCrunch', url: 'https://techcrunch.com/feed/' },
  { sourceName: 'The Verge', url: 'https://www.theverge.com/rss/index.xml' },
  { sourceName: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index' },
];

export function getNewsConfig(env = process.env) {
  return {
    apiKey: (env.NEWS_API_KEY || '').trim(),
    maxPages: int(env.NEWS_API_MAX_PAGES, 1, 5),
    pageSize: int(env.NEWS_API_PAGE_SIZE, 10, 100),
    isProduction: env.NODE_ENV === 'production',
    schedulerEnabled: env.ENABLE_NEWS_SCHEDULER !== 'false',
    fetchOnStart: env.NEWS_FETCH_ON_START !== 'false',
    collectToken: env.COLLECT_TOKEN || '',
    // PM2 cluster mode sets NODE_APP_INSTANCE; only instance 0 schedules.
    isPrimaryInstance: !env.NODE_APP_INSTANCE || env.NODE_APP_INSTANCE === '0',
  };
}
