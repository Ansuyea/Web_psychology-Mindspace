import { Router } from 'express';
import {
  listArticles,
  getArticle,
  listCategories,
  createArticle,
  updateArticle,
  deleteArticle,
} from '../controllers/articleController.js';
import authMiddleware from '../middleware/auth.js';
import roleMiddleware from '../middleware/role.js';

const router = Router();

// Public
router.get('/', listArticles);
router.get('/categories', listCategories);
router.get('/:id', getArticle);

// Admin CRUD
router.post('/', authMiddleware, roleMiddleware('admin'), createArticle);
router.put('/:id', authMiddleware, roleMiddleware('admin'), updateArticle);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deleteArticle);

export default router;
