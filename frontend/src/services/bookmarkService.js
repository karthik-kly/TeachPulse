import api from './api.js';

export const listBookmarks = ({ page = 1, limit = 20 } = {}, signal) =>
  api.get('/bookmarks', { params: { page, limit }, signal });
export const addBookmark = (articleId) => api.post(`/bookmarks/${articleId}`);
export const removeBookmark = (articleId) => api.delete(`/bookmarks/${articleId}`);

/** The API has no "is this saved?" call, so collect every saved article id. */
export async function listAllBookmarkIds(signal) {
  const ids = [];
  for (let page = 1; ; page += 1) {
    const { bookmarks, pagination } = await listBookmarks({ page, limit: 100 }, signal);
    ids.push(...bookmarks.map((b) => b.articleId));
    if (!pagination.hasNextPage) return ids;
  }
}
