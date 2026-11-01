import User from '../models/User.js';
import Department from '../models/Department.js';
import Semester from '../models/Semester.js';
import { generateToken } from '../middleware/auth.js';

// @desc    Register a new student
// @route   POST /api/auth/register
// @access  Public
export const registerStudent = async (req, res, next) => {
  try {
    const { name, email, password, rollNumber, department, semester, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // Verify department exists if provided
    if (department) {
      const deptExists = await Department.findById(department);
      if (!deptExists) {
        return res.status(400).json({
          success: false,
          message: 'Selected department does not exist.',
        });
      }
    }

    // Verify semester exists if provided
    if (semester) {
      const semExists = await Semester.findById(semester);
      if (!semExists) {
        return res.status(400).json({
          success: false,
          message: 'Selected semester does not exist.',
        });
      }
    }

    // Create student
    const user = await User.create({
      name,
      email,
      password,
      role: 'student',
      rollNumber,
      department: department || null,
      semester: semester || null,
      phone: phone || '',
    });

    const token = generateToken(user._id, user.role);

    // Return sanitized user object
    const sanitizedUser = await User.findById(user._id)
      .populate('department', 'name code')
      .populate('semester', 'number name');

    res.status(201).json({
      success: true,
      message: 'Student registered successfully.',
      token,
      user: sanitizedUser,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    User Login (Student, Faculty, Admin)
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    // Explicitly select password since select: false on schema
    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+password')
      .populate('department', 'name code')
      .populate('semester', 'number name');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Please contact college administration.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user._id, user.role);

    // Remove password before returning
    user.password = undefined;

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get currently logged-in user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('department', 'name code')
      .populate('semester', 'number name');

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user (client clears token)
// @route   POST /api/auth/logout
// @access  Private
export const logout = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

// @desc    Secure Initial Admin Setup
// @route   POST /api/auth/setup-admin
// @access  Protected via ADMIN_SETUP_KEY
export const setupAdmin = async (req, res, next) => {
  try {
    const providedKey = req.headers['x-admin-setup-key'] || req.body.setupKey;
    const masterKey = process.env.ADMIN_SETUP_KEY || 'sdiet_admin_master_setup_key_2026';

    if (!providedKey || providedKey !== masterKey) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Invalid or missing Admin Setup Key.',
      });
    }

    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required to create the Admin account.',
      });
    }

    const existingAdmin = await User.findOne({ email: email.toLowerCase() });
    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const admin = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: 'admin',
    });

    const token = generateToken(admin._id, admin.role);

    res.status(201).json({
      success: true,
      message: 'Initial Admin account created successfully.',
      token,
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    next(error);
  }
};
