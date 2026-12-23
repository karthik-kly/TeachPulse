// Needs `npm ci`, but no database: every request here is rejected before a query runs.
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('register and login are rate limited; other routes are not', async (t) => {
  process.env.MONGO_URI ||= 'mongodb://127.0.0.1:27017/unused';
  process.env.JWT_SECRET ||= 'test-only-secret-0123456789-abcdefghij';
  const { default: app } = await import('../app.js');
  const server = app.listen(0);
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}/api/v1`;

  for (const path of ['/auth/register', '/auth/login']) {
    for (let i = 0; i < 10; i += 1) {
      assert.equal((await fetch(base + path, { method: 'POST' })).status, 400);
    }
    const blocked = await fetch(base + path, { method: 'POST' });
    assert.equal(blocked.status, 429);
    assert.ok(blocked.headers.get('retry-after'));
    const body = await blocked.json();
    assert.equal(body.success, false);
    assert.equal(typeof body.message, 'string');
  }

  for (let i = 0; i < 15; i += 1) {
    assert.equal((await fetch(`${base}/news?page=0`)).status, 400);
    assert.equal((await fetch(`${base}/bookmarks`)).status, 401);
  }
});
