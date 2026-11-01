import express from 'express';
import {
  getAssignmentsBySubject,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  deleteAssignment,
} from '../controllers/assignmentController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { uploadMaterial } from '../middleware/upload.js';

const router = express.Router();

router.use(authenticate);

// View assignments
router.get('/subject/:subjectId', getAssignmentsBySubject);
router.get('/:id', getAssignmentById);

// Create assignment with optional reference file (Faculty and Admin)
router.post(
  '/',
  authorize('faculty', 'admin'),
  uploadMaterial.single('file'),
  createAssignment
);

router.put('/:id', authorize('faculty', 'admin'), updateAssignment);
router.delete('/:id', authorize('faculty', 'admin'), deleteAssignment);

export default router;
