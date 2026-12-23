import { Router } from 'express';
import { getSources } from '../controllers/newsController.js';

const router = Router();

router.get('/', getSources);

export default router;
