import mongoose from 'mongoose';

const evidenceSchema = new mongoose.Schema({
  findingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Finding',
    required: true
  },
  type: {
    type: String,
    enum: ['FILE', 'LINK'],
    required: true
  },
  url: {
    type: String,
    required: true
  },
  fileName: {
    type: String
  },
  originalName: {
    type: String
  },
  mimetype: {
    type: String
  },
  size: {
    type: Number
  },
  notes: {
    type: String
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

evidenceSchema.index({ findingId: 1 });

export default mongoose.model('Evidence', evidenceSchema);