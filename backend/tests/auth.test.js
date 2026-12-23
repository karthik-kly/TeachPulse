// Needs `npm install` and MONGO_URI_TEST (a disposable database).
import { test } from 'node:test';
import assert from 'node:assert/strict';

const uri = process.env.MONGO_URI_TEST;

test('auth and bookmark endpoints', { skip: !uri && 'MONGO_URI_TEST not set' }, async (t) => {
  process.env.MONGO_URI = uri;
  process.env.JWT_SECRET ||= 'test-only-secret-0123456789-abcdefghij';
  const { default: mongoose } = await import('mongoose');
  const { default: jwt } = await import('jsonwebtoken');
  const { default: app } = await import('../app.js');
  const { default: User } = await import('../models/User.js');
  const { default: Article } = await import('../models/Article.js');
  const { default: Bookmark } = await import('../models/Bookmark.js');

  await mongoose.connect(uri);
  await Promise.all([User.init(), Article.init(), Bookmark.init()]);
  const marker = `auth${Date.now()}`;
  const emails = [`${marker}@example.com`, `${marker}-2@example.com`];
  const article = await Article.create({
    title: marker, sourceName: marker, sourceType: 'rss', originalUrl: `https://example.com/${marker}`,
  });
  const server = app.listen(0);
  t.after(async () => {
    server.close();
    const users = await User.find({ email: { $in: emails } });
    await Bookmark.deleteMany({ userId: { $in: users.map((u) => u._id) } });
    await User.deleteMany({ email: { $in: emails } });
    await Article.deleteOne({ _id: article._id });
    await mongoose.disconnect();
  });

  const base = `http://127.0.0.1:${server.address().port}/api/v1`;
  const call = async (method, path, { body, token } = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };

  const account = { name: 'Test User', email: emails[0], password: 'passw0rd-ok' };
  const registered = await call('POST', '/auth/register', { body: account });
  assert.equal(registered.status, 201);
  assert.equal(registered.body.data.user.password, undefined);
  const stored = await User.findOne({ email: emails[0] }).select('+password');
  assert.match(stored.password, /^\$2[aby]\$/);
  assert.equal((await call('POST', '/auth/register', { body: account })).status, 409);
  assert.equal((await call('POST', '/auth/register', { body: { ...account, password: 'short' } })).status, 400);

  const login = await call('POST', '/auth/login', { body: account });
  assert.equal(login.status, 200);
  const { token } = login.body.data;
  assert.equal((await call('POST', '/auth/login', { body: { ...account, password: 'wrong-passw0rd' } })).status, 401);
  assert.equal((await call('POST', '/auth/login', { body: { ...account, email: { $ne: null } } })).status, 400);

  assert.equal((await call('GET', '/auth/me', { token })).body.data.user.email, emails[0]);
  assert.equal((await call('GET', '/auth/me')).status, 401);
  assert.equal((await call('GET', '/auth/me', { token: `${token}x` })).status, 401);
  const expired = jwt.sign({ exp: 1 }, process.env.JWT_SECRET, { subject: String(stored._id) });
  assert.equal((await call('GET', '/auth/me', { token: expired })).status, 401);

  const path = `/bookmarks/${article._id}`;
  assert.equal((await call('POST', path)).status, 401);
  assert.equal((await call('POST', path, { token })).status, 201);
  assert.equal((await call('POST', path, { token })).status, 409);
  assert.equal((await call('POST', '/bookmarks/bad', { token })).status, 400);
  assert.equal((await call('POST', `/bookmarks/${'0'.repeat(24)}`, { token })).status, 404);
  const list = await call('GET', '/bookmarks', { token });
  assert.equal(list.body.data.bookmarks[0].article.title, marker);

  // A second user must not see or remove the first user's bookmark.
  const other = await call('POST', '/auth/register', { body: { ...account, email: emails[1] } });
  const otherToken = other.body.data.token;
  assert.equal((await call('GET', '/bookmarks', { token: otherToken })).body.data.pagination.total, 0);
  assert.equal((await call('DELETE', path, { token: otherToken })).status, 404);
  assert.equal((await call('DELETE', path, { token })).status, 200);
  assert.equal((await call('DELETE', path, { token })).status, 404);
});
