import Subject from '../models/Subject.js';
import User from '../models/User.js';

// @desc    Get subjects (Role-filtered: Student sees their semester subjects; Faculty sees assigned; Admin sees all)
// @route   GET /api/subjects
// @access  Private
export const getSubjects = async (req, res, next) => {
  try {
    const query = { isActive: true };

    if (req.user.role === 'student') {
      if (req.user.department) query.department = req.user.department;
      if (req.user.semester) query.semester = req.user.semester;
    } else if (req.user.role === 'faculty') {
      const { all } = req.query;
      // By default faculty sees their own assigned subjects unless they request all in their department
      if (!all || all === 'false') {
        query.faculty = req.user._id;
      } else if (req.user.department) {
        query.department = req.user.department;
      }
    } else if (req.user.role === 'admin') {
      const { department, semester, faculty } = req.query;
      if (department) query.department = department;
      if (semester) query.semester = semester;
      if (faculty) query.faculty = faculty;
    }

    const subjects = await Subject.find(query)
      .populate('department', 'name code')
      .populate('semester', 'number name')
      .populate('faculty', 'name email designation')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: subjects.length,
      subjects,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single subject by ID
// @route   GET /api/subjects/:id
// @access  Private
export const getSubjectById = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id)
      .populate('department', 'name code')
      .populate('semester', 'number name')
      .populate('faculty', 'name email designation phone');

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    // Check student access (must be enrolled in the subject's department & semester)
    if (req.user.role === 'student') {
      const userDept = req.user.department?.toString();
      const userSem = req.user.semester?.toString();
      const subjDept = subject.department?._id?.toString() || subject.department?.toString();
      const subjSem = subject.semester?._id?.toString() || subject.semester?.toString();

      if (userDept && subjDept && userDept !== subjDept) {
        return res.status(403).json({
          success: false,
          message: 'Access restricted: You are not enrolled in this department.',
        });
      }
      if (userSem && subjSem && userSem !== subjSem) {
        return res.status(403).json({
          success: false,
          message: 'Access restricted: You are not enrolled in this semester.',
        });
      }
    }

    res.status(200).json({
      success: true,
      subject,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new subject
// @route   POST /api/subjects
// @access  Private (Admin only)
export const createSubject = async (req, res, next) => {
  try {
    const { name, code, department, semester, faculty, credits, description, syllabus } =
      req.body;

    const existing = await Subject.findOne({ code: code.toUpperCase(), department });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `A subject with code '${code.toUpperCase()}' already exists in this department.`,
      });
    }

    // Verify faculty role if assigned
    if (faculty) {
      const facultyUser = await User.findById(faculty);
      if (!facultyUser || facultyUser.role !== 'faculty') {
        return res.status(400).json({
          success: false,
          message: 'Assigned user is not a valid faculty member.',
        });
      }
    }

    const subject = await Subject.create({
      name,
      code: code.toUpperCase(),
      department,
      semester,
      faculty: faculty || null,
      credits: credits || 3,
      description: description || '',
      syllabus: syllabus || '',
    });

    const populatedSubject = await Subject.findById(subject._id)
      .populate('department', 'name code')
      .populate('semester', 'number name')
      .populate('faculty', 'name email designation');

    res.status(201).json({
      success: true,
      message: 'Subject created successfully.',
      subject: populatedSubject,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a subject
// @route   PUT /api/subjects/:id
// @access  Private (Admin only)
export const updateSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    const { name, code, department, semester, faculty, credits, description, syllabus, isActive } =
      req.body;

    if (name) subject.name = name;
    if (code) subject.code = code.toUpperCase();
    if (department) subject.department = department;
    if (semester) subject.semester = semester;
    if (faculty !== undefined) subject.faculty = faculty || null;
    if (credits !== undefined) subject.credits = credits;
    if (description !== undefined) subject.description = description;
    if (syllabus !== undefined) subject.syllabus = syllabus;
    if (isActive !== undefined) subject.isActive = isActive;

    await subject.save();

    const updated = await Subject.findById(subject._id)
      .populate('department', 'name code')
      .populate('semester', 'number name')
      .populate('faculty', 'name email designation');

    res.status(200).json({
      success: true,
      message: 'Subject updated successfully.',
      subject: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a subject
// @route   DELETE /api/subjects/:id
// @access  Private (Admin only)
export const deleteSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    subject.isActive = false;
    await subject.save();

    res.status(200).json({
      success: true,
      message: 'Subject deactivated successfully.',
    });
  } catch (error) {
    next(error);
  }
};
