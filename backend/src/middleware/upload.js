import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Base directory for uploads
const uploadsRoot = path.join(__dirname, '../../uploads');
const notesDir = path.join(uploadsRoot, 'notes');
const submissionsDir = path.join(uploadsRoot, 'submissions');

// Ensure destination directories exist
[uploadsRoot, notesDir, submissionsDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Allowed file extensions and MIME types
const allowedExtensions = ['.pdf', '.ppt', '.pptx', '.doc', '.docx'];
const allowedMimeTypes = [
  'application/pdf',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

// File filter function
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  if (!allowedExtensions.includes(ext)) {
    return cb(
      new Error(`Invalid file type (${ext}). Only PDF, PPT, PPTX, DOC, and DOCX files are allowed.`),
      false
    );
  }

  // Also verify MIME type where available
  if (file.mimetype && !allowedMimeTypes.includes(file.mimetype)) {
    // Some browsers send generic octet-stream for pptx/docx, allow if extension is verified
    if (file.mimetype !== 'application/octet-stream') {
      return cb(
        new Error(`Unsupported MIME type: ${file.mimetype}`),
        false
      );
    }
  }

  cb(null, true);
};

// Storage generator
const createStorage = (subfolder) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      const dest = path.join(uploadsRoot, subfolder);
      cb(null, dest);
    },
    filename: (req, file, cb) => {
      // Sanitize original filename (remove path traversal attempts & special characters)
      const sanitizedBase = path
        .basename(file.originalname)
        .replace(/[^a-zA-Z0-9._-]/g, '_');
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const ext = path.extname(sanitizedBase).toLowerCase();
      const nameWithoutExt = path.basename(sanitizedBase, ext);

      cb(null, `${nameWithoutExt}-${uniqueSuffix}${ext}`);
    },
  });

// Max size (default 25 MB)
const maxFileSize = (Number(process.env.MAX_FILE_SIZE_MB) || 25) * 1024 * 1024;

export const uploadMaterial = multer({
  storage: createStorage('notes'),
  fileFilter,
  limits: { fileSize: maxFileSize },
});

export const uploadSubmission = multer({
  storage: createStorage('submissions'),
  fileFilter,
  limits: { fileSize: maxFileSize },
});
