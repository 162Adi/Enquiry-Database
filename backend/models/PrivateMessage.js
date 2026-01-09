const mongoose = require('mongoose');

const privateMessageSchema = new mongoose.Schema(
    {
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        receiver: {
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
        read: {
            type: Boolean,
            default: false
        },
        reactions: [{
            user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            emoji: String
        }]
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('PrivateMessage', privateMessageSchema);
