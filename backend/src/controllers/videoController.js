import VideoLecture from '../models/VideoLecture.js';
import Subject from '../models/Subject.js';

// @desc    Get all video lectures for a subject
// @route   GET /api/videos/subject/:subjectId
// @access  Private (Students, Faculty, Admin)
export const getVideosBySubject = async (req, res, next) => {
  try {
    const { subjectId } = req.params;
    const { unit } = req.query;

    const query = { subject: subjectId };
    if (unit) query.unit = Number(unit);

    const videos = await VideoLecture.find(query)
      .populate('uploadedBy', 'name email designation')
      .sort({ unit: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: videos.length,
      videos,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a new video lecture
// @route   POST /api/videos
// @access  Private (Faculty, Admin)
export const createVideoLecture = async (req, res, next) => {
  try {
    const { title, description, subjectId, unit, videoUrl, duration } = req.body;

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

    const video = await VideoLecture.create({
      title,
      description: description || '',
      subject: subjectId,
      unit: unit ? Number(unit) : 1,
      videoUrl,
      duration: duration || '',
      uploadedBy: req.user._id,
    });

    const populatedVideo = await VideoLecture.findById(video._id).populate(
      'uploadedBy',
      'name email designation'
    );

    res.status(201).json({
      success: true,
      message: 'Video lecture added successfully.',
      video: populatedVideo,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a video lecture
// @route   PUT /api/videos/:id
// @access  Private (Faculty owner or Admin)
export const updateVideoLecture = async (req, res, next) => {
  try {
    const video = await VideoLecture.findById(req.params.id);
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video lecture not found.',
      });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwner = video.uploadedBy.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot modify video lectures added by another faculty.',
      });
    }

    const { title, description, unit, videoUrl, duration } = req.body;
    if (title) video.title = title;
    if (description !== undefined) video.description = description;
    if (unit !== undefined) video.unit = Number(unit);
    if (videoUrl) video.videoUrl = videoUrl;
    if (duration !== undefined) video.duration = duration;

    await video.save();

    res.status(200).json({
      success: true,
      message: 'Video lecture updated successfully.',
      video,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a video lecture
// @route   DELETE /api/videos/:id
// @access  Private (Faculty owner or Admin)
export const deleteVideoLecture = async (req, res, next) => {
  try {
    const video = await VideoLecture.findById(req.params.id);
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video lecture not found.',
      });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwner = video.uploadedBy.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot delete video lectures added by another faculty.',
      });
    }

    await VideoLecture.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Video lecture deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
