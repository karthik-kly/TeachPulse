import jwt from 'jsonwebtoken';
import env from '../config/env.js';

// Pinned so a token cannot choose its own verification algorithm.
const ALGORITHM = 'HS256';

export function signToken(userId) {
  return jwt.sign({}, env.jwtSecret, {
    algorithm: ALGORITHM,
    expiresIn: env.jwtExpiresIn,
    subject: String(userId),
  });
}

/** Returns the decoded payload, or throws if the token is invalid or expired. */
export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret, { algorithms: [ALGORITHM] });
}
