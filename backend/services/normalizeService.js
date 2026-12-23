import { normalizeUrl } from '../utils/url.js';
import { categorize } from '../utils/categorize.js';

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };

export function cleanText(value, max) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/?[a-z!][^>]*>/gi, ' ')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
      if (code[0] !== '#') return ENTITIES[code.toLowerCase()] ?? match;
      const point = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return point <= 0x10ffff ? String.fromCodePoint(point) : match;
    })
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim();
}

/** Converts a raw item to the Article schema. Returns null if it cannot be stored. */
export function normalizeArticle(raw, now = new Date()) {
  const title = cleanText(raw.title, 500);
  const originalUrl = normalizeUrl(raw.originalUrl);
  const sourceName = cleanText(raw.sourceName, 200);
  if (!title || !originalUrl || !sourceName || !['api', 'rss'].includes(raw.sourceType)) return null;

  const description = cleanText(raw.description, 5000);
  const published = raw.publishedAt ? new Date(raw.publishedAt) : null;

  return {
    title,
    description,
    sourceName,
    sourceType: raw.sourceType,
    originalUrl,
    imageUrl: normalizeUrl(raw.imageUrl),
    category: categorize(title, description),
    author: cleanText(raw.author, 200) || null,
    // Never invent a publication date: unknown stays null.
    publishedAt: published && !Number.isNaN(published.getTime()) ? published : null,
    collectedAt: now,
  };
}
