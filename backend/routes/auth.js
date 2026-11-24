import { Router } from 'express';
import { register, login, logout, me, updateMe } from '../controllers/authController.js';
import { validateRegister, validateLogin } from '../validators/authValidator.js';
import authMiddleware from '../middleware/auth.js';

const router = Router();

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/logout', authMiddleware, logout);
router.get('/me', authMiddleware, me);
router.put('/me', authMiddleware, updateMe);

export default router;
