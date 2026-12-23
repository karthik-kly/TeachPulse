import ApiError from '../utils/ApiError.js';

/**
 * Returns middleware that checks a set of required fields on req.body.
 * Keeps validation declarative and out of controllers.
 *
 *   validateBody(['email', 'password'])
 */
export const validateBody = (requiredFields = []) => (req, res, next) => {
  const body = req.body ?? {};
  const missing = requiredFields.filter(
    (field) => body[field] === undefined || body[field] === null || body[field] === ''
  );

  if (missing.length) {
    return next(ApiError.badRequest(`Missing required fields: ${missing.join(', ')}`));
  }
  return next();
};

/**
 * Validates that a route param is a well-formed Mongo ObjectId.
 *
 *   validateObjectIdParam('id')
 */
export const validateObjectIdParam = (paramName) => (req, res, next) => {
  const value = req.params[paramName];
  if (!/^[a-fA-F0-9]{24}$/.test(value)) {
    return next(ApiError.badRequest(`Invalid ${paramName}`));
  }
  return next();
};
