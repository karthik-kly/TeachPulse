// DROPS the database in MONGO_URI, then inserts 30 [TEST] articles. Disposable databases only.
// Run from backend/:  node --input-type=module < ../e2e/seed.mjs
import mongoose from 'mongoose';
const { default: Article } = await import(`${process.cwd()}/models/Article.js`);
const { normalizeArticle } = await import(`${process.cwd()}/services/normalizeService.js`);
if (!/e2e|test/.test(process.env.MONGO_URI ?? '')) throw new Error('MONGO_URI must name an e2e or test database');
await mongoose.connect(process.env.MONGO_URI);
await mongoose.connection.dropDatabase();
await Article.init();
const topics = ['Security breach report', 'Python compiler release', 'Cloud servers on AWS'];
await Article.insertMany(Array.from({ length: 30 }, (_, i) => normalizeArticle({
  title: `[TEST] ${topics[i % 3]} ${i}${i === 4 ? ' quantum' : ''}`,
  sourceName: i % 2 ? 'Test Source A' : 'Test Source B',
  sourceType: 'rss',
  originalUrl: `https://example.com/t/${i}`,
  publishedAt: new Date(Date.UTC(2026, 11, 1, i)),
})));
await mongoose.disconnect();
