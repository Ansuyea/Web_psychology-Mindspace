import { Router } from 'express';
import authMiddleware from '../middleware/auth.js';
import roleMiddleware from '../middleware/role.js';
import { getStats } from '../controllers/adminController.js';
import {
  createPsychologist, updatePsychologist, deletePsychologist,
  createServiceArea, updateServiceArea, deleteServiceArea,
  createSchedule as adminCreateSchedule, updateSchedule as adminUpdateSchedule,
  deleteSchedule as adminDeleteSchedule, resetPassword,
} from '../controllers/psychologistAdminController.js';
import {
  listUsers, createUser, updateUserRole, deleteUser,
} from '../controllers/userAdminController.js';

const router = Router();

router.get('/stats', authMiddleware, roleMiddleware('admin'), getStats);

// Psychologists (admin only)
router.post('/psychologists', authMiddleware, roleMiddleware('admin'), createPsychologist);
router.put('/psychologists/:id', authMiddleware, roleMiddleware('admin'), updatePsychologist);
router.delete('/psychologists/:id', authMiddleware, roleMiddleware('admin'), deletePsychologist);

// Service areas (admin only)
router.post('/service-areas', authMiddleware, roleMiddleware('admin'), createServiceArea);
router.put('/service-areas/:id', authMiddleware, roleMiddleware('admin'), updateServiceArea);
router.delete('/service-areas/:id', authMiddleware, roleMiddleware('admin'), deleteServiceArea);

// Schedules (admin only)
router.post('/schedules', authMiddleware, roleMiddleware('admin'), adminCreateSchedule);
router.put('/schedules/:id', authMiddleware, roleMiddleware('admin'), adminUpdateSchedule);
router.delete('/schedules/:id', authMiddleware, roleMiddleware('admin'), adminDeleteSchedule);

// Password reset (admin only)
router.post('/reset-password/:userId', authMiddleware, roleMiddleware('admin'), resetPassword);

// Users (admin only)
router.get('/users', authMiddleware, roleMiddleware('admin'), listUsers);
router.post('/users', authMiddleware, roleMiddleware('admin'), createUser);
router.patch('/users/:id/role', authMiddleware, roleMiddleware('admin'), updateUserRole);
router.delete('/users/:id', authMiddleware, roleMiddleware('admin'), deleteUser);

export default router;
