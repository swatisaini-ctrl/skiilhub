import express from 'express';
import {
  getSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
} from '../controllers/subjectController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = express.Router();

router.use(authenticate);

// View subjects (Role-filtered)
router.get('/', getSubjects);
router.get('/:id', getSubjectById);

// Admin-only management
router.post(
  '/',
  authorize('admin'),
  validateBody(['name', 'code', 'department', 'semester']),
  createSubject
);
router.put('/:id', authorize('admin'), updateSubject);
router.delete('/:id', authorize('admin'), deleteSubject);

export default router;
