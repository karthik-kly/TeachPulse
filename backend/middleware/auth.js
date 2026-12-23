import ApiError from '../utils/ApiError.js';
import { verifyToken } from '../utils/token.js';

/** Requires `Authorization: Bearer <token>` and sets req.userId. */
export default function requireAuth(req, res, next) {
  const match = /^Bearer ([^\s]+)$/i.exec(req.get('authorization') ?? '');
  if (!match) return next(ApiError.unauthorized('Authentication required'));

  let payload;
  try {
    payload = verifyToken(match[1]);
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Token has expired' : 'Invalid token';
    return next(ApiError.unauthorized(message));
  }

  if (typeof payload.sub !== 'string' || !/^[a-f0-9]{24}$/i.test(payload.sub)) {
    return next(ApiError.unauthorized('Invalid token'));
  }
  req.userId = payload.sub;
  return next();
}
