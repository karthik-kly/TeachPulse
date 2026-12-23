import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { addBookmark, listBookmarks, removeBookmark } from '../services/bookmarkService.js';

export const createBookmark = asyncHandler(async (req, res) =>
  sendSuccess(res, { bookmark: await addBookmark(req.userId, req.params.articleId) }, 'Article bookmarked', 201)
);

export const getBookmarks = asyncHandler(async (req, res) =>
  sendSuccess(res, await listBookmarks(req.userId, req.query), 'Bookmarks fetched')
);

export const deleteBookmark = asyncHandler(async (req, res) => {
  await removeBookmark(req.userId, req.params.articleId);
  return sendSuccess(res, {}, 'Bookmark removed');
});
