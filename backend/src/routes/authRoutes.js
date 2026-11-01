import express from 'express';
import {
  registerStudent,
  login,
  getMe,
  logout,
  setupAdmin,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = express.Router();

// Public routes
router.post(
  '/register',
  validateBody(['name', 'email', 'password']),
  registerStudent
);
router.post('/login', validateBody(['email', 'password']), login);
router.post('/setup-admin', setupAdmin);

// Protected routes
router.get('/me', authenticate, getMe);
router.post('/logout', authenticate, logout);

export default router;
