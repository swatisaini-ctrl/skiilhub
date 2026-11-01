import express from 'express';
import {
  getVideosBySubject,
  createVideoLecture,
  updateVideoLecture,
  deleteVideoLecture,
} from '../controllers/videoController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = express.Router();

router.use(authenticate);

// View videos
router.get('/subject/:subjectId', getVideosBySubject);

// Create, update, delete (Faculty and Admin)
router.post(
  '/',
  authorize('faculty', 'admin'),
  validateBody(['title', 'subjectId', 'videoUrl']),
  createVideoLecture
);
router.put('/:id', authorize('faculty', 'admin'), updateVideoLecture);
router.delete('/:id', authorize('faculty', 'admin'), deleteVideoLecture);

export default router;
