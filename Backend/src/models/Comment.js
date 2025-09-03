import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  entityType: {
    type: String,
    enum: ['FINDING', 'PLAN'],
    required: true
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: function() {
      return this.entityType === 'FINDING' ? 'Finding' : 'Plan';
    }
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  text: {
    type: String,
    required: true
  },
  mentions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
});

commentSchema.index({ entityType: 1, entityId: 1 });
commentSchema.index({ authorId: 1 });

export default mongoose.model('Comment', commentSchema);