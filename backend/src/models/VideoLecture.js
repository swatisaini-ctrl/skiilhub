import mongoose from 'mongoose';

const videoLectureSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide video lecture title'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Video must be linked to a Subject'],
    },
    unit: {
      type: Number,
      default: 1,
      min: [1, 'Unit number must be at least 1'],
    },
    videoUrl: {
      type: String,
      required: [true, 'Please provide video URL or embed link'],
      trim: true,
    },
    duration: {
      type: String,
      trim: true,
      default: '',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

videoLectureSchema.index({ subject: 1, unit: 1 });

const VideoLecture = mongoose.model('VideoLecture', videoLectureSchema);
export default VideoLecture;
