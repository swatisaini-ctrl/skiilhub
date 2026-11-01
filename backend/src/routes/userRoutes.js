import express from 'express';
import {
  getUsers,
  createUser,
  getUserById,
  updateUser,
  deleteUser,
} from '../controllers/userController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = express.Router();

router.use(authenticate);

// Admin-only user management
router
  .route('/')
  .get(authorize('admin'), getUsers)
  .post(authorize('admin'), validateBody(['name', 'email', 'password', 'role']), createUser);

router
  .route('/:id')
  .get(getUserById)
  .put(updateUser)
  .delete(authorize('admin'), deleteUser);

export default router;
