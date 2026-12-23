import { Router } from 'express';
import authRoutes from './authRoutes.js';
import bookmarkRoutes from './bookmarkRoutes.js';
import healthRoutes from './healthRoutes.js';
import newsRoutes from './newsRoutes.js';
import sourceRoutes from './sourceRoutes.js';

const router = Router();

// Versioned API mount point. Domain routers are added here by their owning modules.
router.use('/auth', authRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/health', healthRoutes);
router.use('/news', newsRoutes);
router.use('/sources', sourceRoutes);

export default router;
