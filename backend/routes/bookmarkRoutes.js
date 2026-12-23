import { Router } from 'express';
import * as bookmarks from '../controllers/bookmarkController.js';
import requireAuth from '../middleware/auth.js';
import { validateObjectIdParam } from '../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', bookmarks.getBookmarks);
router.post('/:articleId', validateObjectIdParam('articleId'), bookmarks.createBookmark);
router.delete('/:articleId', validateObjectIdParam('articleId'), bookmarks.deleteBookmark);

export default router;
