import api from './api.js';

export const listNews = ({ category, source, page, limit }, signal) =>
  api.get(category ? `/news/category/${category}` : '/news', {
    params: { page, limit, source: source || undefined },
    signal,
  });

export const searchNews = ({ q, source, page, limit }, signal) =>
  api.get('/news/search', { params: { q, page, limit, source: source || undefined }, signal });

export const getArticle = (id, signal) => api.get(`/news/${encodeURIComponent(id)}`, { signal });
export const getSources = (signal) => api.get('/sources', { signal });
