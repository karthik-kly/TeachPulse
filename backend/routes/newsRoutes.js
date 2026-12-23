import { Router } from 'express';
import * as news from '../controllers/newsController.js';
import devOnly from '../middleware/devOnly.js';
import { validateObjectIdParam } from '../middleware/validate.js';

const router = Router();

router.get('/', news.getNews);
router.get('/search', news.searchNews);
router.get('/category/:category', news.getNewsByCategory);
router.post('/collect', devOnly, news.collectNews);
router.get('/:id', validateObjectIdParam('id'), news.getNewsById);

export default router;
