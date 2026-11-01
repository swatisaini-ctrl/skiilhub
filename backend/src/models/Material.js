import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide material title'],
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
      required: [true, 'Material must be linked to a Subject'],
    },
    unit: {
      type: Number,
      default: 1,
      min: [1, 'Unit number must be at least 1'],
    },
    fileUrl: {
      type: String,
      required: [true, 'File path or URL is required'],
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
      required: [true, 'File size is required'],
    },
    fileType: {
      type: String,
      enum: ['pdf', 'ppt', 'pptx', 'doc', 'docx', 'other'],
      default: 'pdf',
    },
    mimeType: {
      type: String,
      default: 'application/octet-stream',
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

materialSchema.index({ subject: 1, unit: 1 });
materialSchema.index({ uploadedBy: 1 });

const Material = mongoose.model('Material', materialSchema);
export default Material;
