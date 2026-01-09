const mongoose = require('mongoose');

const groupMembershipSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['General', 'Technical', 'Business', 'Support', 'Other'],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure a user is only a member of a category once
groupMembershipSchema.index({ user: 1, category: 1 }, { unique: true });

module.exports = mongoose.model('GroupMembership', groupMembershipSchema);
