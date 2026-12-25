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
import {
  listCategories, createCategory, updateCategory, deleteCategory,
  listQuestions, createQuestion, updateQuestion, deleteQuestion,
  listOptions, createOption, updateOption, deleteOption,
} from '../controllers/assessmentAdminController.js';
import { listReservations } from '../controllers/reservationAdminController.js';
import { updateReservationStatus } from '../controllers/reservationController.js';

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

// Assessment management (admin only)
router.get('/assessment/categories', authMiddleware, roleMiddleware('admin'), listCategories);
router.post('/assessment/categories', authMiddleware, roleMiddleware('admin'), createCategory);
router.put('/assessment/categories/:id', authMiddleware, roleMiddleware('admin'), updateCategory);
router.delete('/assessment/categories/:id', authMiddleware, roleMiddleware('admin'), deleteCategory);

router.get('/assessment/questions', authMiddleware, roleMiddleware('admin'), listQuestions);
router.post('/assessment/questions', authMiddleware, roleMiddleware('admin'), createQuestion);
router.put('/assessment/questions/:id', authMiddleware, roleMiddleware('admin'), updateQuestion);
router.delete('/assessment/questions/:id', authMiddleware, roleMiddleware('admin'), deleteQuestion);

router.get('/assessment/options', authMiddleware, roleMiddleware('admin'), listOptions);
router.post('/assessment/options', authMiddleware, roleMiddleware('admin'), createOption);
router.put('/assessment/options/:id', authMiddleware, roleMiddleware('admin'), updateOption);
router.delete('/assessment/options/:id', authMiddleware, roleMiddleware('admin'), deleteOption);

// Reservations (admin only)
router.get('/reservations', authMiddleware, roleMiddleware('admin'), listReservations);
router.patch('/reservations/:id/status', authMiddleware, roleMiddleware('admin'), updateReservationStatus);

export default router;
