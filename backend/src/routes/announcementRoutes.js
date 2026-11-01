import express from 'express';
import {
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
} from '../controllers/announcementController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = express.Router();

router.use(authenticate);

// View announcements
router.get('/', getAnnouncements);

// Publish announcement (Faculty and Admin)
router.post(
  '/',
  authorize('faculty', 'admin'),
  validateBody(['title', 'content']),
  createAnnouncement
);

// Delete announcement (Creator or Admin)
router.delete('/:id', authorize('faculty', 'admin'), deleteAnnouncement);

export default router;
