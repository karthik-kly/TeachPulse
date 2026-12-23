import Parser from 'rss-parser';
import { RSS_FEEDS } from '../config/news.js';

export const createParser = () =>
  new Parser({
    timeout: 15000,
    headers: { 'User-Agent': 'TechPulse/1.0 (news aggregator)' },
    customFields: {
      item: [
        ['media:content', 'mediaContent', { keepArray: true }],
        ['media:thumbnail', 'mediaThumbnail'],
        ['content:encoded', 'contentEncoded'],
      ],
    },
  });

export function extractImage(item) {
  if (item.enclosure?.url && (!item.enclosure.type || item.enclosure.type.startsWith('image/'))) {
    return item.enclosure.url;
  }
  const media = [item.mediaContent, item.mediaThumbnail].flat().find((m) => {
    const attrs = m?.$;
    return attrs?.url && (!attrs.medium || attrs.medium === 'image') && (!attrs.type || attrs.type.startsWith('image/'));
  });
  if (media) return media.$.url;
  const html = `${item.contentEncoded ?? ''} ${item.content ?? ''}`;
  const src = html.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1];
  return src ? src.replace(/&amp;/g, '&').replace(/&#038;/g, '&') : null;
}

export const mapRssItem = (item, sourceName) => ({
  title: item.title,
  description: item.contentSnippet || item.summary || item.content || '',
  sourceName,
  sourceType: 'rss',
  originalUrl: item.link,
  imageUrl: extractImage(item),
  author: item.creator || item.author || null,
  publishedAt: item.isoDate || item.pubDate || null,
});

/** Feeds are fetched independently: one failure never affects the others. */
export async function fetchRss({ parser = createParser(), feeds = RSS_FEEDS } = {}) {
  const settled = await Promise.allSettled(feeds.map((feed) => parser.parseURL(feed.url)));
  const items = [];
  const reports = settled.map((result, i) => {
    const { sourceName } = feeds[i];
    if (result.status === 'rejected') {
      return { source: sourceName, ok: false, fetched: 0, error: result.reason?.message ?? 'Unknown error' };
    }
    const mapped = (result.value.items ?? []).map((item) => mapRssItem(item, sourceName));
    items.push(...mapped);
    return { source: sourceName, ok: true, fetched: mapped.length };
  });
  return { items, reports };
}
