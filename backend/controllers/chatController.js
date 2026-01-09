const GroupMessage = require('../models/GroupMessage');
const GroupMembership = require('../models/GroupMembership');
const PrivateMessage = require('../models/PrivateMessage');
const FollowRequest = require('../models/FollowRequest');

// Get Group Messages
exports.getGroupMessages = async (req, res) => {
    try {
        const { category } = req.params;

        const messages = await GroupMessage.find({ category })
            .populate('sender', 'username')
            .sort({ createdAt: 1 });

        res.json({ messages });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Send Group Message
exports.sendGroupMessage = async (req, res) => {
    try {
        const { category } = req.params;
        const { content } = req.body;

        if (!content) {
            return res.status(400).json({ message: 'Message content is required' });
        }

        // Membership check removed per user request - anyone can chat
        // const isMember = await GroupMembership.exists({ user: req.user._id, category });
        // if (!isMember) return res.status(403).json({ message: '...' });

        const message = await GroupMessage.create({
            category,
            sender: req.user._id,
            content,
        });

        const populatedMessage = await GroupMessage.findById(message._id).populate(
            'sender',
            'username'
        );

        res.status(201).json({ message: populatedMessage });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Check Membership
exports.checkMembership = async (req, res) => {
    try {
        const { category } = req.params;
        const isMember = await GroupMembership.exists({
            user: req.user._id,
            category,
        });
        res.json({ isMember: !!isMember });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Check if Mutual Follow
const checkMutualFollow = async (userA, userB) => {
    const aFollowsB = await FollowRequest.exists({ sender: userA, receiver: userB, status: 'accepted' });
    const bFollowsA = await FollowRequest.exists({ sender: userB, receiver: userA, status: 'accepted' });
    return aFollowsB && bFollowsA;
};

// Get Private Messages
exports.getPrivateMessages = async (req, res) => {
    try {
        const { userId } = req.params;

        // Check permission (Mutual Follow)
        if (!(await checkMutualFollow(req.user._id, userId))) {
            return res.status(403).json({ message: 'Must be mutual followers to chat' });
        }

        const messages = await PrivateMessage.find({
            $or: [
                { sender: req.user._id, receiver: userId },
                { sender: userId, receiver: req.user._id }
            ]
        }).sort({ createdAt: 1 });

        res.json({ messages });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Send Private Message
exports.sendPrivateMessage = async (req, res) => {
    try {
        const { userId } = req.params;
        const { content } = req.body;

        if (!content) return res.status(400).json({ message: 'Content required' });

        // Check permission (Mutual Follow)
        if (!(await checkMutualFollow(req.user._id, userId))) {
            return res.status(403).json({ message: 'Must be mutual followers to chat' });
        }

        const message = await PrivateMessage.create({
            sender: req.user._id,
            receiver: userId,
            content
        });

        res.status(201).json({ message });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// React to Message (Group or Private)
exports.reactToMessage = async (req, res) => {
    try {
        const { messageId, type } = req.params; // type: 'group' or 'private'
        const { emoji } = req.body;

        const Model = type === 'group' ? GroupMessage : PrivateMessage;
        const message = await Model.findById(messageId);

        if (!message) return res.status(404).json({ message: 'Message not found' });

        // Check if user already reacted with THIS emoji? Or just any emoji?
        // Requirement: "Reaction counts only".
        // Usually, toggle: if clicked same emoji, remove. If different, add/swap?
        // Simple implementation: Toggle specific emoji.

        const existingReactionIndex = message.reactions.findIndex(
            r => r.user.toString() === req.user._id.toString() && r.emoji === emoji
        );

        if (existingReactionIndex > -1) {
            // Remove
            message.reactions.splice(existingReactionIndex, 1);
        } else {
            // Add (optional: remove other reactions by same user if you want 1 reaction per user)
            // Sticking to multiple reactions allowed per user (e.g. 👍 and ❤️ is fine)
            message.reactions.push({ user: req.user._id, emoji });
        }

        await message.save();
        res.json({ reactions: message.reactions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
