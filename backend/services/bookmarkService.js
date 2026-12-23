import Article from '../models/Article.js';
import Bookmark from '../models/Bookmark.js';
import ApiError from '../utils/ApiError.js';
import { intParam } from './newsQueryService.js';

// Every query is scoped by userId, which comes from the verified token only.

export async function addBookmark(userId, articleId, { bookmarks = Bookmark, articles = Article } = {}) {
  if (!(await articles.exists({ _id: articleId }))) throw ApiError.notFound('Article not found');
  try {
    // The unique (userId, articleId) index rejects duplicates, including concurrent ones.
    return await bookmarks.create({ userId, articleId });
  } catch (err) {
    if (err?.code === 11000) throw ApiError.conflict('Article is already bookmarked');
    throw err;
  }
}

export async function listBookmarks(userId, params = {}, { bookmarks = Bookmark, articles = Article } = {}) {
  const page = intParam(params.page, 'page', 1, 10000);
  const limit = intParam(params.limit, 'limit', 20, 100);

  const [rows, total] = await Promise.all([
    bookmarks.find({ userId }).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    bookmarks.countDocuments({ userId }),
  ]);
  const found = await articles.find({ _id: { $in: rows.map((row) => row.articleId) } }).lean();
  const byId = new Map(found.map((article) => [String(article._id), article]));

  const totalPages = Math.ceil(total / limit);
  return {
    bookmarks: rows.map(({ _id, articleId, createdAt }) => ({
      _id,
      articleId,
      createdAt,
      article: byId.get(String(articleId)) ?? null,
    })),
    pagination: { page, limit, total, totalPages, hasNextPage: page < totalPages },
  };
}

export async function removeBookmark(userId, articleId, { bookmarks = Bookmark } = {}) {
  const { deletedCount } = await bookmarks.deleteOne({ userId, articleId });
  if (!deletedCount) throw ApiError.notFound('Bookmark not found');
}
