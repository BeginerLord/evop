import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  desc: {
    type: String,
    required: true
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  dueDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['PENDIENTE', 'EN_PROGRESO', 'COMPLETADA'],
    default: 'PENDIENTE'
  },
  metric: {
    type: String
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

const planSchema = new mongoose.Schema({
  findingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Finding',
    required: true,
    unique: true
  },
  notes: {
    type: String
  },
  overallStatus: {
    type: String,
    enum: ['ABIERTO', 'EN_PROGRESO', 'CERRADO'],
    default: 'ABIERTO'
  },
  tasks: [taskSchema],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

planSchema.index({ findingId: 1 });
planSchema.index({ overallStatus: 1 });

export default mongoose.model('Plan', planSchema);