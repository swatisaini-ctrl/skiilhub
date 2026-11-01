import mongoose from 'mongoose';

const semesterSchema = new mongoose.Schema(
  {
    number: {
      type: Number,
      required: [true, 'Please provide semester number (1-8)'],
      min: [1, 'Semester number must be at least 1'],
      max: [8, 'Semester number cannot exceed 8'],
    },
    name: {
      type: String,
      required: [true, 'Please provide semester name (e.g., Semester 3)'],
      trim: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Semester must belong to a Department'],
    },
    academicYear: {
      type: String,
      trim: true,
      default: '2025-2026',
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

// Prevent duplicate semester numbers inside the same department
semesterSchema.index({ department: 1, number: 1 }, { unique: true });

const Semester = mongoose.model('Semester', semesterSchema);
export default Semester;
