import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import requireAuth from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { registerLimiter, loginLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.post('/register', registerLimiter, validateBody(['name', 'email', 'password']), auth.register);
router.post('/login', loginLimiter, validateBody(['email', 'password']), auth.login);
router.get('/me', requireAuth, auth.me);

export default router;
