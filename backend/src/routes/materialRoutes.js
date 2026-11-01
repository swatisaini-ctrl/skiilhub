import express from 'express';
import {
  getMaterialsBySubject,
  uploadStudyMaterial,
  downloadMaterial,
  deleteMaterial,
} from '../controllers/materialController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { uploadMaterial } from '../middleware/upload.js';

const router = express.Router();

router.use(authenticate);

// View & Download
router.get('/subject/:subjectId', getMaterialsBySubject);
router.get('/download/:id', downloadMaterial);

// Upload (Faculty and Admin)
router.post(
  '/',
  authorize('faculty', 'admin'),
  uploadMaterial.single('file'),
  uploadStudyMaterial
);

// Delete
router.delete('/:id', authorize('faculty', 'admin'), deleteMaterial);

export default router;
