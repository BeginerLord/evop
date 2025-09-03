import mongoose from 'mongoose';

const findingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  processId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Process',
    required: true
  },
  severity: {
    type: String,
    enum: ['BAJA', 'MEDIA', 'ALTA', 'CRITICA'],
    required: true
  },
  status: {
    type: String,
    enum: ['NUEVO', 'EN_ANALISIS', 'EN_PLAN', 'EN_SEGUIMIENTO', 'CERRADO', 'REABIERTO'],
    default: 'NUEVO'
  },
  assignees: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  closedAt: {
    type: Date
  },
  closedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

findingSchema.index({ processId: 1, status: 1 });
findingSchema.index({ assignees: 1 });
findingSchema.index({ severity: 1 });
findingSchema.index({ title: 'text', description: 'text' });

export default mongoose.model('Finding', findingSchema);