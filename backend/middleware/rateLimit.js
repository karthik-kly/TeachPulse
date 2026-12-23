import { rateLimit } from 'express-rate-limit';
import { sendFailure } from '../utils/response.js';

// Counters are per client IP and held in memory: each process counts separately
// and a restart clears them. Use a shared store when running several instances.
const createLimiter = ({ message, ...options }) =>
  rateLimit({
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => sendFailure(res, message, 429),
    ...options,
  });

export const registerLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: 'Too many registration attempts. Please try again later.',
});

// Successful logins are not counted, so only failures use up the allowance.
export const loginLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: 'Too many login attempts. Please try again later.',
});
