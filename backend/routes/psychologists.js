import { Router } from 'express';
import { getPsychologists, getCategories, getMyReservations } from '../controllers/psychologistController.js';
import authMiddleware from '../middleware/auth.js';
import roleMiddleware from '../middleware/role.js';

const router = Router();

// Daftar psikolog (opsional ?category_id) — butuh login untuk personalisasi
router.get('/', authMiddleware, getPsychologists);
router.get('/categories', authMiddleware, getCategories);

// Reservasi yang ditugaskan ke psikolog yang sedang login
router.get('/me/reservations', authMiddleware, roleMiddleware('psychologist', 'admin'), getMyReservations);

export default router;
