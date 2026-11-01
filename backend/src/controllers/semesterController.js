import Semester from '../models/Semester.js';

// @desc    Get all semesters (filter by department)
// @route   GET /api/semesters
// @access  Public / Authenticated
export const getSemesters = async (req, res, next) => {
  try {
    const { department } = req.query;
    const query = { isActive: true };

    if (department) query.department = department;

    const semesters = await Semester.find(query)
      .populate('department', 'name code')
      .sort({ number: 1 });

    res.status(200).json({
      success: true,
      count: semesters.length,
      semesters,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new semester
// @route   POST /api/semesters
// @access  Private (Admin only)
export const createSemester = async (req, res, next) => {
  try {
    const { number, name, department, academicYear } = req.body;

    const existing = await Semester.findOne({ department, number });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Semester ${number} already exists for this department.`,
      });
    }

    const semester = await Semester.create({
      number,
      name: name || `Semester ${number}`,
      department,
      academicYear: academicYear || '2025-2026',
    });

    const populatedSemester = await Semester.findById(semester._id).populate(
      'department',
      'name code'
    );

    res.status(201).json({
      success: true,
      message: 'Semester created successfully.',
      semester: populatedSemester,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a semester
// @route   PUT /api/semesters/:id
// @access  Private (Admin only)
export const updateSemester = async (req, res, next) => {
  try {
    const semester = await Semester.findById(req.params.id);
    if (!semester) {
      return res.status(404).json({
        success: false,
        message: 'Semester not found.',
      });
    }

    const { name, academicYear, isActive } = req.body;
    if (name) semester.name = name;
    if (academicYear) semester.academicYear = academicYear;
    if (isActive !== undefined) semester.isActive = isActive;

    await semester.save();

    res.status(200).json({
      success: true,
      message: 'Semester updated successfully.',
      semester,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a semester
// @route   DELETE /api/semesters/:id
// @access  Private (Admin only)
export const deleteSemester = async (req, res, next) => {
  try {
    const semester = await Semester.findById(req.params.id);
    if (!semester) {
      return res.status(404).json({
        success: false,
        message: 'Semester not found.',
      });
    }

    semester.isActive = false;
    await semester.save();

    res.status(200).json({
      success: true,
      message: 'Semester deactivated successfully.',
    });
  } catch (error) {
    next(error);
  }
};
