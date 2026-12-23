// Needs `npm install`. The database/HTTP test also needs MONGO_URI_TEST (a disposable database).
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('real rss-parser reads RSS XML', async () => {
  const { createParser, mapRssItem } = await import('../services/rssService.js');
  const xml = `<?xml version="1.0"?><rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>t</title>
    <item><title>Hello</title><link>https://e.com/a</link><pubDate>Wed, 23 Dec 2026 10:00:00 GMT</pubDate>
    <media:thumbnail url="https://e.com/i.jpg"/></item></channel></rss>`;
  const item = mapRssItem((await createParser().parseString(xml)).items[0], 'T');
  assert.equal(item.originalUrl, 'https://e.com/a');
  assert.equal(item.imageUrl, 'https://e.com/i.jpg');
  assert.equal(item.publishedAt, '2026-12-23T10:00:00.000Z');
});

const uri = process.env.MONGO_URI_TEST;

test('MongoDB insertion and HTTP endpoints', { skip: !uri && 'MONGO_URI_TEST not set' }, async (t) => {
  process.env.MONGO_URI = uri;
  process.env.JWT_SECRET ||= 'test-only-secret-0123456789-abcdefghij';
  const { default: mongoose } = await import('mongoose');
  const { default: app } = await import('../app.js');
  const { default: Article } = await import('../models/Article.js');
  const { saveArticles } = await import('../services/articleStore.js');
  const { normalizeArticle } = await import('../services/normalizeService.js');

  await mongoose.connect(uri);
  await Article.init();
  const marker = `itest${Date.now()}`;
  const url = `https://example.com/${marker}`;
  const server = app.listen(0);
  t.after(async () => {
    server.close();
    await Article.deleteMany({ originalUrl: url });
    await mongoose.disconnect();
  });

  const doc = normalizeArticle({ title: `Security ${marker}`, sourceName: marker, sourceType: 'rss', originalUrl: url });
  assert.equal((await saveArticles([doc])).inserted, 1);
  assert.equal((await saveArticles([{ ...doc, title: 'changed' }])).inserted, 0);

  const base = `http://127.0.0.1:${server.address().port}/api/v1`;
  const get = async (path) => {
    const res = await fetch(base + path);
    return { status: res.status, body: await res.json() };
  };
  const list = await get(`/news?source=${marker}`);
  assert.equal(list.body.data.pagination.total, 1);
  const { _id, title } = list.body.data.articles[0];
  assert.equal(title, `Security ${marker}`);
  assert.equal((await get(`/news/${_id}`)).status, 200);
  assert.equal((await get(`/news/search?q=${marker}`)).body.data.articles.length, 1);
  assert.equal((await get(`/news/category/cybersecurity?source=${marker}`)).body.data.articles.length, 1);
  assert.equal((await get('/sources')).status, 200);
  assert.equal((await get('/news/search')).status, 400);
  assert.equal((await get('/news/bad')).status, 400);
  assert.equal((await get(`/news/${'0'.repeat(24)}`)).status, 404);
});
