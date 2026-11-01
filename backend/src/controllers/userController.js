import User from '../models/User.js';

// @desc    Get all users (with filters: role, department, semester, search)
// @route   GET /api/users
// @access  Private (Admin only)
export const getUsers = async (req, res, next) => {
  try {
    const { role, department, semester, search } = req.query;
    const query = {};

    if (role) query.role = role;
    if (department) query.department = department;
    if (semester) query.semester = semester;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .populate('department', 'name code')
      .populate('semester', 'number name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a user (Admin creates Faculty or Student)
// @route   POST /api/users
// @access  Private (Admin only)
export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, rollNumber, department, semester, designation, phone } =
      req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email already exists.',
      });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: role || 'student',
      rollNumber: role === 'student' ? rollNumber : undefined,
      department: department || null,
      semester: semester || null,
      designation: role === 'faculty' ? designation : '',
      phone: phone || '',
    });

    const populatedUser = await User.findById(user._id)
      .select('-password')
      .populate('department', 'name code')
      .populate('semester', 'number name');

    res.status(201).json({
      success: true,
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} account created successfully.`,
      user: populatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private (Admin or Self)
export const getUserById = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot view other users profiles.',
      });
    }

    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('department', 'name code')
      .populate('semester', 'number name');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (Admin or Self)
export const updateUser = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const isSelf = req.user._id.toString() === req.params.id;

    if (!isAdmin && !isSelf) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot modify other users profiles.',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const { name, phone, avatar, designation, department, semester, isActive, role } = req.body;

    // Self-editable fields
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (avatar !== undefined) user.avatar = avatar;

    // Admin-only editable fields
    if (isAdmin) {
      if (designation !== undefined) user.designation = designation;
      if (department !== undefined) user.department = department;
      if (semester !== undefined) user.semester = semester;
      if (isActive !== undefined) user.isActive = isActive;
      if (role && ['student', 'faculty', 'admin'].includes(role)) user.role = role;
    }

    await user.save();

    const updatedUser = await User.findById(user._id)
      .select('-password')
      .populate('department', 'name code')
      .populate('semester', 'number name');

    res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Deactivate or Delete user
// @route   DELETE /api/users/:id
// @access  Private (Admin only)
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Administrators cannot delete their own account.',
      });
    }

    // Soft delete: deactivate user to preserve historical academic records
    user.isActive = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User deactivated successfully.',
    });
  } catch (error) {
    next(error);
  }
};
