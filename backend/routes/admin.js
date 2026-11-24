import { Router } from 'express';
import authMiddleware from '../middleware/auth.js';
import roleMiddleware from '../middleware/role.js';
import { getStats } from '../controllers/adminController.js';

const router = Router();

router.get('/stats', authMiddleware, roleMiddleware('admin'), getStats);

export default router;
