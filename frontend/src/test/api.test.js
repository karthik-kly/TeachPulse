import { describe, expect, it, vi } from 'vitest';
import api, { UNAUTHORIZED_EVENT } from '../services/api.js';
import { getToken, setToken } from '../services/tokenStore.js';

const reply = (status, body) => async (config) => {
  const response = { status, data: body, config, headers: {} };
  if (status < 400) return response;
  throw Object.assign(new Error('failed'), { config, response });
};

describe('API client', () => {
  it('uses /api/v1, sends the bearer token and unwraps data', async () => {
    setToken('abc');
    let seen;
    const data = await api.get('/news', { adapter: (c) => { seen = c; return reply(200, { success: true, data: { ok: 1 } })(c); } });
    expect(seen.baseURL).toBe('http://api.test/api/v1');
    expect(seen.headers.Authorization).toBe('Bearer abc');
    expect(data).toEqual({ ok: 1 });
  });
  it('ends the session on 401 for the current token', async () => {
    setToken('old');
    const listener = vi.fn();
    window.addEventListener(UNAUTHORIZED_EVENT, listener);
    await expect(api.get('/auth/me', { adapter: reply(401, { success: false, message: 'Token has expired' }) }))
      .rejects.toMatchObject({ status: 401, message: 'Token has expired' });
    expect(getToken()).toBeNull();
    expect(listener).toHaveBeenCalledOnce();
    window.removeEventListener(UNAUTHORIZED_EVENT, listener);
  });
  it('keeps a newer token when an old request fails late', async () => {
    setToken('old');
    await expect(api.get('/bookmarks', { adapter: async (c) => { setToken('new'); return reply(401, {})(c); } })).rejects.toBeTruthy();
    expect(getToken()).toBe('new');
  });
});
