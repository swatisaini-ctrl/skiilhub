import express from 'express';
import {
  submitAssignment,
  getMySubmissions,
  getSubmissionsByAssignment,
  gradeSubmission,
  downloadSubmission,
} from '../controllers/submissionController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { uploadSubmission } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';

const router = express.Router();

router.use(authenticate);

// Student routes
router.post(
  '/:assignmentId',
  authorize('student'),
  uploadSubmission.single('file'),
  submitAssignment
);
router.get('/my', authorize('student'), getMySubmissions);

// Shared / Download
router.get('/download/:id', downloadSubmission);

// Faculty & Admin evaluation routes
router.get(
  '/assignment/:assignmentId',
  authorize('faculty', 'admin'),
  getSubmissionsByAssignment
);
router.put(
  '/:id/grade',
  authorize('faculty', 'admin'),
  validateBody(['marks']),
  gradeSubmission
);

export default router;
