import Article from '../models/Article.js';
import ApiError from '../utils/ApiError.js';
import { CATEGORIES, resolveCategory, slugify } from '../utils/categorize.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function stringParam(value, name, max = 100) {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw ApiError.badRequest(`${name} must be a non-empty string of at most ${max} characters`);
  }
  return value.trim();
}

export function intParam(value, name, fallback, max) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value) || +value < 1 || +value > max) {
    throw ApiError.badRequest(`${name} must be an integer between 1 and ${max}`);
  }
  return +value;
}

export function buildQuery(params = {}) {
  const page = intParam(params.page, 'page', 1, 10000);
  const limit = intParam(params.limit, 'limit', 20, 100);
  const filter = {};

  const category = stringParam(params.category, 'category');
  if (category) {
    filter.category = resolveCategory(category);
    if (!filter.category) {
      throw ApiError.badRequest(`Unknown category. Use one of: ${CATEGORIES.map(slugify).join(', ')}`);
    }
  }
  const source = stringParam(params.source, 'source', 200);
  if (source) filter.sourceName = new RegExp(`^${escapeRegex(source)}$`, 'i');

  const q = stringParam(params.q, 'q');
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: pattern }, { description: pattern }];
  }
  return { filter, page, limit };
}

export async function listArticles(params, { model = Article } = {}) {
  const { filter, page, limit } = buildQuery(params);
  const [articles, total] = await Promise.all([
    model.find(filter).sort({ publishedAt: -1, collectedAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    model.countDocuments(filter),
  ]);
  const totalPages = Math.ceil(total / limit);
  return { articles, pagination: { page, limit, total, totalPages, hasNextPage: page < totalPages } };
}

export async function getArticleById(id, { model = Article } = {}) {
  const article = await model.findById(id).lean();
  if (!article) throw ApiError.notFound('Article not found');
  return article;
}

export async function listSources({ model = Article } = {}) {
  const rows = await model.aggregate([
    { $group: { _id: { sourceName: '$sourceName', sourceType: '$sourceType' }, articleCount: { $sum: 1 }, latestPublishedAt: { $max: '$publishedAt' } } },
    { $sort: { '_id.sourceName': 1, '_id.sourceType': 1 } },
  ]);
  return rows.map(({ _id, articleCount, latestPublishedAt }) => ({ ..._id, articleCount, latestPublishedAt }));
}
