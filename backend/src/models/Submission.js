import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      required: [true, 'Submission must be linked to an Assignment'],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Submission must belong to a Student'],
    },
    fileUrl: {
      type: String,
      required: [true, 'Submitted file path/URL is required'],
    },
    fileName: {
      type: String,
      required: [true, 'System filename is required'],
    },
    originalName: {
      type: String,
      required: [true, 'Original filename is required'],
    },
    fileSize: {
      type: Number,
      required: true,
    },
    comments: {
      type: String,
      trim: true,
      default: '',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['submitted', 'graded', 'late'],
      default: 'submitted',
    },
    marks: {
      type: Number,
      default: null,
      min: [0, 'Marks cannot be negative'],
    },
    feedback: {
      type: String,
      trim: true,
      default: '',
    },
    gradedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    gradedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// One submission per student per assignment to prevent duplicate clutter
submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });
submissionSchema.index({ student: 1 });

const Submission = mongoose.model('Submission', submissionSchema);
export default Submission;
