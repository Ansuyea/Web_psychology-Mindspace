import { Router } from 'express';
import { getMyMoods, upsertTodayMood } from '../controllers/moodController.js';
import authMiddleware from '../middleware/auth.js';

const router = Router();

router.get('/', authMiddleware, getMyMoods);
router.post('/', authMiddleware, upsertTodayMood);

export default router;
