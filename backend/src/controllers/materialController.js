import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import Material from '../models/Material.js';
import Subject from '../models/Subject.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.resolve(__dirname, '../../uploads');

// @desc    Get all materials for a subject (Unit-wise)
// @route   GET /api/materials/subject/:subjectId
// @access  Private (Enrolled Students, Assigned Faculty, Admin)
export const getMaterialsBySubject = async (req, res, next) => {
  try {
    const { subjectId } = req.params;
    const { unit } = req.query;

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    const query = { subject: subjectId };
    if (unit) query.unit = Number(unit);

    const materials = await Material.find(query)
      .populate('uploadedBy', 'name email designation')
      .sort({ unit: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: materials.length,
      materials,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload new study material (PDF/PPT/DOC)
// @route   POST /api/materials
// @access  Private (Faculty, Admin)
export const uploadStudyMaterial = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a file to upload.',
      });
    }

    const { title, description, subjectId, unit } = req.body;

    if (!title || !subjectId) {
      // Clean up uploaded file if validation fails
      if (req.file.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({
        success: false,
        message: 'Title and subjectId are required.',
      });
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      if (req.file.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    // Check if faculty is assigned to this subject
    if (
      req.user.role === 'faculty' &&
      subject.faculty?.toString() !== req.user._id.toString()
    ) {
      if (req.file.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not assigned to teach this subject.',
      });
    }

    // Determine clean file extension type
    const ext = path.extname(req.file.originalname).toLowerCase().replace('.', '');
    const validTypes = ['pdf', 'ppt', 'pptx', 'doc', 'docx'];
    const fileType = validTypes.includes(ext) ? ext : 'other';

    const material = await Material.create({
      title,
      description: description || '',
      subject: subjectId,
      unit: unit ? Number(unit) : 1,
      fileUrl: `/uploads/notes/${req.file.filename}`,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileSize: req.file.size,
      fileType,
      mimeType: req.file.mimetype,
      uploadedBy: req.user._id,
    });

    const populatedMaterial = await Material.findById(material._id)
      .populate('uploadedBy', 'name email designation');

    res.status(201).json({
      success: true,
      message: 'Study material uploaded successfully.',
      material: populatedMaterial,
    });
  } catch (error) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};

// @desc    Download material securely with access validation
// @route   GET /api/materials/download/:id
// @access  Private (Authorized users)
export const downloadMaterial = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id).populate('subject');
    if (!material) {
      return res.status(404).json({
        success: false,
        message: 'Material record not found.',
      });
    }

    // Safe path resolution to prevent directory traversal
    const safeFilePath = path.resolve(uploadsRoot, 'notes', material.fileName);
    if (!safeFilePath.startsWith(path.resolve(uploadsRoot, 'notes'))) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden file access attempt.',
      });
    }

    if (!fs.existsSync(safeFilePath)) {
      return res.status(404).json({
        success: false,
        message: 'The requested file could not be found on the server.',
      });
    }

    // Send file as attachment
    res.download(safeFilePath, material.originalName);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete study material
// @route   DELETE /api/materials/:id
// @access  Private (Faculty who uploaded or Admin)
export const deleteMaterial = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return res.status(404).json({
        success: false,
        message: 'Material not found.',
      });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwner = material.uploadedBy.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot delete study materials uploaded by another teacher.',
      });
    }

    // Remove local file if present
    const safeFilePath = path.resolve(uploadsRoot, 'notes', material.fileName);
    if (fs.existsSync(safeFilePath)) {
      fs.unlinkSync(safeFilePath);
    }

    await Material.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Study material deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
