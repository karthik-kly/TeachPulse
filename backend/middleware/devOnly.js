import { timingSafeEqual, createHash } from 'node:crypto';
import ApiError from '../utils/ApiError.js';
import { getNewsConfig } from '../config/news.js';

const hash = (s) => createHash('sha256').update(s).digest();

/** Hidden in production; elsewhere requires the x-collect-token header to match COLLECT_TOKEN. */
export default function devOnly(req, res, next) {
  const { isProduction, collectToken } = getNewsConfig();
  if (isProduction) return next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
  if (!collectToken) return next(ApiError.forbidden('Manual collection is disabled: set COLLECT_TOKEN'));
  if (!timingSafeEqual(hash(req.get('x-collect-token') ?? ''), hash(collectToken))) {
    return next(ApiError.unauthorized('Invalid collection token'));
  }
  return next();
}
