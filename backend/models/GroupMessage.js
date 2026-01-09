const mongoose = require('mongoose');

const groupMessageSchema = new mongoose.Schema(
    {
        category: {
            type: String,
            required: true,
            enum: ['General', 'Technical', 'Business', 'Support', 'Other'],
        },
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: [1000, 'Message cannot exceed 1000 characters'],
        },
        reactions: [{
            user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            emoji: String
        }],
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('GroupMessage', groupMessageSchema);
