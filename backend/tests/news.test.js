import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeUrl } from '../utils/url.js';
import { categorize, resolveCategory } from '../utils/categorize.js';
import { normalizeArticle } from '../services/normalizeService.js';
import { fetchRss } from '../services/rssService.js';
import { fetchNewsApi } from '../services/newsApiService.js';
import { saveArticles } from '../services/articleStore.js';
import { runCollection } from '../services/collectionService.js';
import { buildQuery, listArticles, getArticleById } from '../services/newsQueryService.js';
import { startNewsScheduler, stopNewsScheduler, SCHEDULE } from '../jobs/newsScheduler.js';

const quiet = { log() {}, warn() {}, error() {} };
const config = { apiKey: 'secret', maxPages: 3, pageSize: 1, isProduction: false };
const reply = (status, body = {}) => ({ ok: status < 300, status, json: async () => body });

test('URL normalization strips tracking only', () => {
  assert.equal(normalizeUrl('HTTPS://Example.com:443/a?utm_source=x&id=2&fbclid=y#top'), 'https://example.com/a?id=2');
  assert.equal(normalizeUrl('javascript:alert(1)'), null);
});

test('categorization', () => {
  assert.equal(categorize('OpenAI ships a new LLM'), 'ai & machine learning');
  assert.equal(categorize('Hackers breach bank'), 'cybersecurity');
  assert.equal(categorize('A quiet afternoon'), 'general technology');
  assert.equal(resolveCategory('ai-machine-learning'), 'ai & machine learning');
});

test('normalization handles missing fields and HTML', () => {
  const doc = normalizeArticle({ title: 'A &amp; B', description: '<p>Hi</p>', sourceName: 'S', sourceType: 'rss', originalUrl: 'https://e.com/1' });
  assert.equal(doc.title, 'A & B');
  assert.equal(doc.description, 'Hi');
  assert.equal(doc.imageUrl, null);
  assert.equal(doc.publishedAt, null);
  assert.equal(normalizeArticle({ title: 'x', sourceName: 'S', sourceType: 'rss' }), null);
});

test('one failed feed does not stop the others', async () => {
  const parser = {
    parseURL: async (url) => {
      if (url === 'bad') throw new Error('down');
      return { items: [{ title: 'T', link: 'https://e.com/t', mediaContent: [{ $: { url: 'https://e.com/i.jpg' } }] }] };
    },
  };
  const { items, reports } = await fetchRss({ parser, feeds: [{ sourceName: 'Bad', url: 'bad' }, { sourceName: 'Good', url: 'good' }] });
  assert.equal(items.length, 1);
  assert.equal(items[0].imageUrl, 'https://e.com/i.jpg');
  assert.deepEqual(reports.map((r) => r.ok), [false, true]);
});

test('GNews: mock without key, skipped in production', async () => {
  const mock = await fetchNewsApi({ config: { ...config, apiKey: '' } });
  assert.ok(mock.items.every((i) => i.title.startsWith('[MOCK]')));
  const prod = await fetchNewsApi({ config: { ...config, apiKey: '', isProduction: true } });
  assert.equal(prod.items.length, 0);
});

test('GNews: paginates, retries 429 once, keeps results on quota error', async () => {
  const article = { title: 'T', url: 'https://e.com/1', source: { name: 'S' } };
  const replies = [reply(429), reply(200, { articles: [article] }), reply(403)];
  const { items, reports } = await fetchNewsApi({ config, delayMs: 0, fetchImpl: async () => replies.shift() });
  assert.equal(items.length, 1);
  assert.match(reports[0].error, /quota/);
});

test('GNews: errors never expose the key', async () => {
  const { reports } = await fetchNewsApi({ config, fetchImpl: async (url) => { throw new Error(url); } });
  assert.equal(reports[0].ok, false);
  assert.ok(!JSON.stringify(reports).includes('secret'));
});

test('saving dedupes, never overwrites, tolerates duplicate-key errors', async () => {
  let ops;
  const model = { bulkWrite: async (o) => { ops = o; return { upsertedCount: 1 }; } };
  const doc = { originalUrl: 'https://e.com/1' };
  assert.deepEqual(await saveArticles([doc, doc], { model }), { inserted: 1, duplicates: 1 });
  assert.equal(ops.length, 1);
  assert.deepEqual(Object.keys(ops[0].updateOne.update), ['$setOnInsert']);

  const failing = (code) => ({ bulkWrite: async () => { throw Object.assign(new Error('bulk'), { writeErrors: [{ code }], result: { upsertedCount: 0 } }); } });
  assert.deepEqual(await saveArticles([doc], { model: failing(11000) }), { inserted: 0, duplicates: 1 });
  await assert.rejects(saveArticles([doc], { model: failing(121) }));
});

test('collection does not overlap', async () => {
  let release;
  const slow = () => new Promise((r) => { release = () => r({ items: [], reports: [] }); });
  const save = async () => ({ inserted: 0, duplicates: 0 });
  const first = runCollection({ fetchers: [slow], save, logger: quiet });
  assert.deepEqual(await runCollection({ fetchers: [], save, logger: quiet }), { skipped: true });
  release();
  assert.equal((await first).skipped, false);
});

test('query validation and pagination', async () => {
  for (const bad of [{ page: '0' }, { limit: '101' }, { q: ['a'] }, { q: ' ' }, { category: 'sports' }]) {
    assert.throws(() => buildQuery(bad), { statusCode: 400 });
  }
  const { filter } = buildQuery({ q: 'c++', category: 'cloud-computing', source: 'The Verge' });
  assert.equal(filter.category, 'cloud computing');
  assert.ok(filter.$or[0].title.test('Learning C++'));
  assert.ok(filter.sourceName.test('the verge'));

  let skipped;
  const chain = { sort: () => chain, skip: (n) => { skipped = n; return chain; }, limit: () => chain, lean: async () => [] };
  const model = { find: () => chain, countDocuments: async () => 45, findById: () => ({ lean: async () => null }) };
  const { pagination } = await listArticles({ page: '2' }, { model });
  assert.equal(skipped, 20);
  assert.equal(pagination.totalPages, 3);
  await assert.rejects(getArticleById('x', { model }), { statusCode: 404 });
});

test('scheduler starts only once', () => {
  const calls = [];
  const cronImpl = { schedule: (s) => { calls.push(s); return { stop() {} }; } };
  const options = { config: { schedulerEnabled: true, isPrimaryInstance: true, fetchOnStart: false }, cronImpl, logger: quiet };
  assert.equal(startNewsScheduler(options), true);
  assert.equal(startNewsScheduler(options), false);
  assert.deepEqual(calls, [SCHEDULE]);
  stopNewsScheduler();
});
