import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { signToken } from '../utils/token.js';
import { registerUser, authenticateUser, getProfile } from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);
  return sendSuccess(res, { token: signToken(user._id), user }, 'Registration successful', 201);
});

export const login = asyncHandler(async (req, res) => {
  const user = await authenticateUser(req.body);
  return sendSuccess(res, { token: signToken(user._id), user }, 'Login successful');
});

export const me = asyncHandler(async (req, res) =>
  sendSuccess(res, { user: await getProfile(req.userId) }, 'Profile fetched')
);
