import Announcement from '../models/Announcement.js';

// @desc    Get announcements (Filtered by role, department, semester)
// @route   GET /api/announcements
// @access  Private
export const getAnnouncements = async (req, res, next) => {
  try {
    const { department, subject } = req.query;
    const conditions = [{ targetAudience: 'all' }, { isActive: true }];

    if (req.user.role === 'student') {
      const studentConditions = [{ targetAudience: 'all' }, { targetAudience: 'students' }];
      if (req.user.department) {
        studentConditions.push({
          targetAudience: 'department',
          department: req.user.department,
        });
      }
      if (subject) {
        studentConditions.push({ targetAudience: 'subject', subject });
      }

      const announcements = await Announcement.find({
        isActive: true,
        $or: studentConditions,
      })
        .populate('department', 'name code')
        .populate('subject', 'name code')
        .populate('createdBy', 'name email designation role')
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        count: announcements.length,
        announcements,
      });
    }

    if (req.user.role === 'faculty') {
      const facultyConditions = [{ targetAudience: 'all' }, { targetAudience: 'faculty' }];
      if (req.user.department) {
        facultyConditions.push({
          targetAudience: 'department',
          department: req.user.department,
        });
      }

      const announcements = await Announcement.find({
        isActive: true,
        $or: facultyConditions,
      })
        .populate('department', 'name code')
        .populate('subject', 'name code')
        .populate('createdBy', 'name email designation role')
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        count: announcements.length,
        announcements,
      });
    }

    // Admin sees all announcements
    const query = { isActive: true };
    if (department) query.department = department;
    if (subject) query.subject = subject;

    const announcements = await Announcement.find(query)
      .populate('department', 'name code')
      .populate('subject', 'name code')
      .populate('createdBy', 'name email designation role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: announcements.length,
      announcements,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new announcement
// @route   POST /api/announcements
// @access  Private (Faculty, Admin)
export const createAnnouncement = async (req, res, next) => {
  try {
    const { title, content, priority, targetAudience, department, subject } = req.body;

    const announcement = await Announcement.create({
      title,
      content,
      priority: priority || 'medium',
      targetAudience: targetAudience || 'all',
      department: department || null,
      subject: subject || null,
      createdBy: req.user._id,
    });

    const populated = await Announcement.findById(announcement._id)
      .populate('department', 'name code')
      .populate('subject', 'name code')
      .populate('createdBy', 'name email designation role');

    res.status(201).json({
      success: true,
      message: 'Announcement published successfully.',
      announcement: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete announcement
// @route   DELETE /api/announcements/:id
// @access  Private (Creator or Admin)
export const deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found.',
      });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwner = announcement.createdBy.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot delete announcements created by another user.',
      });
    }

    announcement.isActive = false;
    await announcement.save();

    res.status(200).json({
      success: true,
      message: 'Announcement deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
