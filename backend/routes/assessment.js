import { Router } from 'express';
import { getQuestions, submitAttempt, getMyAttempts } from '../controllers/assessmentController.js';
import authMiddleware from '../middleware/auth.js';

const router = Router();

router.get('/questions', authMiddleware, getQuestions);
router.post('/attempts', authMiddleware, submitAttempt);
router.get('/attempts', authMiddleware, getMyAttempts);

export default router;
