import ApiError from '../utils/ApiError.js';

/**
 * 404 handler for unmatched routes. Register after all routes, before errorHandler.
 */
const notFound = (req, res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

export default notFound;
