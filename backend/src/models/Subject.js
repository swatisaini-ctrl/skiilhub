import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide subject name'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Please provide subject code (e.g., CSE-301)'],
      uppercase: true,
      trim: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Subject must belong to a Department'],
    },
    semester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Semester',
      required: [true, 'Subject must belong to a Semester'],
    },
    faculty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    credits: {
      type: Number,
      default: 3,
      min: [1, 'Credits must be at least 1'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    syllabus: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

subjectSchema.index({ code: 1, department: 1 }, { unique: true });
subjectSchema.index({ semester: 1 });
subjectSchema.index({ faculty: 1 });

const Subject = mongoose.model('Subject', subjectSchema);
export default Subject;
