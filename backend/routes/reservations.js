import { Router } from 'express';
import {
  getSchedules,
  createReservation,
  getMyReservations,
  cancelReservation,
  updateReservationStatus,
} from '../controllers/reservationController.js';
import authMiddleware from '../middleware/auth.js';

const router = Router();

router.get('/schedules', authMiddleware, getSchedules);
router.post('/', authMiddleware, createReservation);
router.get('/', authMiddleware, getMyReservations);
router.patch('/:id/cancel', authMiddleware, cancelReservation);
router.patch('/:id/status', authMiddleware, updateReservationStatus);

export default router;
