import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { sendSuccess } from '../utils/response.js';
import { listArticles, getArticleById, listSources } from '../services/newsQueryService.js';
import { runCollection } from '../services/collectionService.js';

export const getNews = asyncHandler(async (req, res) =>
  sendSuccess(res, await listArticles(req.query), 'News fetched')
);

export const getNewsByCategory = asyncHandler(async (req, res) =>
  sendSuccess(res, await listArticles({ ...req.query, category: req.params.category }), 'News fetched')
);

export const searchNews = asyncHandler(async (req, res) => {
  if (req.query.q === undefined) throw ApiError.badRequest('Query parameter q is required');
  return sendSuccess(res, await listArticles(req.query), 'Search results');
});

export const getNewsById = asyncHandler(async (req, res) =>
  sendSuccess(res, { article: await getArticleById(req.params.id) }, 'Article fetched')
);

export const getSources = asyncHandler(async (req, res) =>
  sendSuccess(res, { sources: await listSources() }, 'Sources fetched')
);

export const collectNews = asyncHandler(async (req, res) => {
  const summary = await runCollection();
  if (summary.skipped) throw ApiError.conflict('A collection run is already in progress');
  return sendSuccess(res, summary, 'Collection finished');
});
