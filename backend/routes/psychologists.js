import { Router } from 'express';
import { getPsychologists, getCategories, getMyReservations, getPsychologistDetail } from '../controllers/psychologistController.js';
import {
  createSchedule as psyCreateSchedule, updateSchedule as psyUpdateSchedule,
  deleteSchedule as psyDeleteSchedule, getSchedulesByPsychologist,
} from '../controllers/psychologistAdminController.js';
import authMiddleware from '../middleware/auth.js';
import roleMiddleware from '../middleware/role.js';

const router = Router();

// Daftar psikolog (opsional ?category_id) — butuh login untuk personalisasi
router.get('/', authMiddleware, getPsychologists);
router.get('/categories', authMiddleware, getCategories);

// Reservasi yang ditugaskan ke psikolog yang sedang login
router.get('/me/reservations', authMiddleware, roleMiddleware('psychologist', 'admin'), getMyReservations);

// Jadwal psikolog (psikolog sendiri atau admin)
router.get('/:id/schedules', authMiddleware, getSchedulesByPsychologist);
router.post('/schedules', authMiddleware, roleMiddleware('psychologist', 'admin'), psyCreateSchedule);
router.put('/schedules/:id', authMiddleware, roleMiddleware('psychologist', 'admin'), psyUpdateSchedule);
router.delete('/schedules/:id', authMiddleware, roleMiddleware('psychologist', 'admin'), psyDeleteSchedule);

// Detail psikolog (harus setelah route spesifik agar tidak bentrok)
router.get('/:id', authMiddleware, getPsychologistDetail);

export default router;
