/**
 * Wraps async route handlers so rejected promises are forwarded to the
 * centralized error middleware instead of crashing the request.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
