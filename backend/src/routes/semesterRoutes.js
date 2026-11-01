import express from 'express';
import {
  getSemesters,
  createSemester,
  updateSemester,
  deleteSemester,
} from '../controllers/semesterController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = express.Router();

router.get('/', getSemesters);

// Admin-only routes
router.post(
  '/',
  authenticate,
  authorize('admin'),
  validateBody(['number', 'department']),
  createSemester
);
router.put('/:id', authenticate, authorize('admin'), updateSemester);
router.delete('/:id', authenticate, authorize('admin'), deleteSemester);

export default router;
