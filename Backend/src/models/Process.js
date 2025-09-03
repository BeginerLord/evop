import mongoose from 'mongoose';

const processSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

processSchema.index({ name: 'text', description: 'text' });
processSchema.index({ ownerId: 1 });

export default mongoose.model('Process', processSchema);