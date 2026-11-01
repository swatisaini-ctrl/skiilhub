import express from 'express';
import {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from '../controllers/departmentController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = express.Router();

router.get('/', getDepartments);
router.get('/:id', getDepartmentById);

// Admin-only mutations
router.post(
  '/',
  authenticate,
  authorize('admin'),
  validateBody(['name', 'code']),
  createDepartment
);
router.put('/:id', authenticate, authorize('admin'), updateDepartment);
router.delete('/:id', authenticate, authorize('admin'), deleteDepartment);

export default router;
