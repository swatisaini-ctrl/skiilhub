import Assignment from '../models/Assignment.js';
import Subject from '../models/Subject.js';

// @desc    Get assignments for a subject
// @route   GET /api/assignments/subject/:subjectId
// @access  Private (Students, Faculty, Admin)
export const getAssignmentsBySubject = async (req, res, next) => {
  try {
    const { subjectId } = req.params;

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    const assignments = await Assignment.find({ subject: subjectId, isActive: true })
      .populate('createdBy', 'name email designation')
      .sort({ dueDate: 1 });

    res.status(200).json({
      success: true,
      count: assignments.length,
      assignments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single assignment by ID
// @route   GET /api/assignments/:id
// @access  Private
export const getAssignmentById = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('subject', 'name code department semester')
      .populate('createdBy', 'name email designation');

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found.',
      });
    }

    res.status(200).json({
      success: true,
      assignment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new assignment
// @route   POST /api/assignments
// @access  Private (Faculty, Admin)
export const createAssignment = async (req, res, next) => {
  try {
    const { title, description, subjectId, dueDate, maxMarks } = req.body;

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    if (
      req.user.role === 'faculty' &&
      subject.faculty?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not assigned to teach this subject.',
      });
    }

    const assignmentData = {
      title,
      description,
      subject: subjectId,
      dueDate: new Date(dueDate),
      maxMarks: maxMarks ? Number(maxMarks) : 100,
      createdBy: req.user._id,
    };

    if (req.file) {
      assignmentData.attachmentUrl = `/uploads/notes/${req.file.filename}`;
      assignmentData.attachmentName = req.file.originalname;
    }

    const assignment = await Assignment.create(assignmentData);

    const populatedAssignment = await Assignment.findById(assignment._id)
      .populate('subject', 'name code')
      .populate('createdBy', 'name email designation');

    res.status(201).json({
      success: true,
      message: 'Assignment created successfully.',
      assignment: populatedAssignment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update assignment
// @route   PUT /api/assignments/:id
// @access  Private (Faculty creator or Admin)
export const updateAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found.',
      });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwner = assignment.createdBy.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot modify assignments created by another faculty.',
      });
    }

    const { title, description, dueDate, maxMarks, isActive } = req.body;
    if (title) assignment.title = title;
    if (description) assignment.description = description;
    if (dueDate) assignment.dueDate = new Date(dueDate);
    if (maxMarks) assignment.maxMarks = Number(maxMarks);
    if (isActive !== undefined) assignment.isActive = isActive;

    await assignment.save();

    res.status(200).json({
      success: true,
      message: 'Assignment updated successfully.',
      assignment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete assignment
// @route   DELETE /api/assignments/:id
// @access  Private (Faculty creator or Admin)
export const deleteAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found.',
      });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwner = assignment.createdBy.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot delete assignments created by another faculty.',
      });
    }

    assignment.isActive = false;
    await assignment.save();

    res.status(200).json({
      success: true,
      message: 'Assignment deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
