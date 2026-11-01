import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import Submission from '../models/Submission.js';
import Assignment from '../models/Assignment.js';
import Subject from '../models/Subject.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.resolve(__dirname, '../../uploads');

// @desc    Submit an assignment (Students only)
// @route   POST /api/submissions/:assignmentId
// @access  Private (Student only)
export const submitAssignment = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload your assignment file.',
      });
    }

    const { assignmentId } = req.params;
    const { comments } = req.body;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment || !assignment.isActive) {
      if (req.file.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(404).json({
        success: false,
        message: 'Assignment not found or is no longer active.',
      });
    }

    // Determine if late
    const now = new Date();
    const isLate = now > new Date(assignment.dueDate);
    const status = isLate ? 'late' : 'submitted';

    // Check if student already submitted
    let submission = await Submission.findOne({
      assignment: assignmentId,
      student: req.user._id,
    });

    if (submission) {
      // Remove old file if student is re-submitting before grading
      if (submission.status === 'graded') {
        if (req.file.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        return res.status(400).json({
          success: false,
          message: 'Cannot resubmit: This assignment has already been graded.',
        });
      }

      const oldFilePath = path.resolve(uploadsRoot, 'submissions', submission.fileName);
      if (fs.existsSync(oldFilePath)) fs.unlinkSync(oldFilePath);

      submission.fileUrl = `/uploads/submissions/${req.file.filename}`;
      submission.fileName = req.file.filename;
      submission.originalName = req.file.originalname;
      submission.fileSize = req.file.size;
      submission.comments = comments || submission.comments;
      submission.submittedAt = now;
      submission.status = status;

      await submission.save();

      return res.status(200).json({
        success: true,
        message: isLate ? 'Assignment submitted late.' : 'Assignment resubmitted successfully.',
        submission,
      });
    }

    // Create new submission
    submission = await Submission.create({
      assignment: assignmentId,
      student: req.user._id,
      fileUrl: `/uploads/submissions/${req.file.filename}`,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileSize: req.file.size,
      comments: comments || '',
      submittedAt: now,
      status,
    });

    res.status(201).json({
      success: true,
      message: isLate ? 'Assignment submitted late.' : 'Assignment submitted successfully.',
      submission,
    });
  } catch (error) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};

// @desc    Get student's own submissions and learning progress
// @route   GET /api/submissions/my
// @access  Private (Student only)
export const getMySubmissions = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ student: req.user._id })
      .populate({
        path: 'assignment',
        select: 'title maxMarks dueDate subject',
        populate: {
          path: 'subject',
          select: 'name code',
        },
      })
      .populate('gradedBy', 'name email designation')
      .sort({ submittedAt: -1 });

    // Calculate progress stats
    const totalSubmissions = submissions.length;
    const gradedCount = submissions.filter((s) => s.status === 'graded').length;
    const totalScoreScored = submissions.reduce((acc, s) => acc + (s.marks || 0), 0);
    const totalMaxMarks = submissions.reduce(
      (acc, s) => acc + (s.marks !== null ? s.assignment?.maxMarks || 0 : 0),
      0
    );

    res.status(200).json({
      success: true,
      stats: {
        totalSubmissions,
        gradedCount,
        totalScoreScored,
        totalMaxMarks,
        averagePercentage: totalMaxMarks > 0 ? ((totalScoreScored / totalMaxMarks) * 100).toFixed(1) : 0,
      },
      submissions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get submissions for an assignment
// @route   GET /api/submissions/assignment/:assignmentId
// @access  Private (Faculty of subject, Admin)
export const getSubmissionsByAssignment = async (req, res, next) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findById(assignmentId).populate('subject');
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found.',
      });
    }

    if (
      req.user.role === 'faculty' &&
      assignment.subject?.faculty?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not assigned to grade submissions for this subject.',
      });
    }

    const submissions = await Submission.find({ assignment: assignmentId })
      .populate('student', 'name email rollNumber department semester')
      .populate('gradedBy', 'name email designation')
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Grade a student submission
// @route   PUT /api/submissions/:id/grade
// @access  Private (Faculty of subject, Admin)
export const gradeSubmission = async (req, res, next) => {
  try {
    const { marks, feedback } = req.body;

    const submission = await Submission.findById(req.params.id)
      .populate('assignment')
      .populate('student', 'name email rollNumber');

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found.',
      });
    }

    const maxMarks = submission.assignment?.maxMarks || 100;
    const numericMarks = Number(marks);

    if (isNaN(numericMarks) || numericMarks < 0 || numericMarks > maxMarks) {
      return res.status(400).json({
        success: false,
        message: `Marks must be between 0 and ${maxMarks}.`,
      });
    }

    submission.marks = numericMarks;
    submission.feedback = feedback || '';
    submission.status = 'graded';
    submission.gradedBy = req.user._id;
    submission.gradedAt = new Date();

    await submission.save();

    res.status(200).json({
      success: true,
      message: 'Submission graded successfully.',
      submission,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download submission file safely
// @route   GET /api/submissions/download/:id
// @access  Private (Student owner, Faculty, Admin)
export const downloadSubmission = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission record not found.',
      });
    }

    const isStudentOwner = submission.student.toString() === req.user._id.toString();
    const isStaff = req.user.role === 'faculty' || req.user.role === 'admin';

    if (!isStudentOwner && !isStaff) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot access other students submission files.',
      });
    }

    const safeFilePath = path.resolve(uploadsRoot, 'submissions', submission.fileName);
    if (!safeFilePath.startsWith(path.resolve(uploadsRoot, 'submissions'))) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden path traversal attempt.',
      });
    }

    if (!fs.existsSync(safeFilePath)) {
      return res.status(404).json({
        success: false,
        message: 'Submission file not found on the server.',
      });
    }

    res.download(safeFilePath, submission.originalName);
  } catch (error) {
    next(error);
  }
};
