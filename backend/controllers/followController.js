const FollowRequest = require('../models/FollowRequest');
const User = require('../models/User');

// Send Follow Request
exports.sendFollowRequest = async (req, res) => {
    try {
        const { receiverId } = req.body;

        if (req.user._id.toString() === receiverId) {
            return res.status(400).json({ message: 'Cannot follow yourself' });
        }

        const existingRequest = await FollowRequest.findOne({
            sender: req.user._id,
            receiver: receiverId,
        });

        if (existingRequest) {
            return res.status(400).json({ message: 'Request already exists' });
        }

        const request = await FollowRequest.create({
            sender: req.user._id,
            receiver: receiverId,
        });

        res.status(201).json({ message: 'Follow request sent', request });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Accept Follow Request
exports.acceptFollowRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        const request = await FollowRequest.findById(requestId);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if (request.receiver.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to accept this request' });
        }

        request.status = 'accepted';
        await request.save();

        res.json({ message: 'Follow request accepted', request });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Reject Follow Request
exports.rejectFollowRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        const request = await FollowRequest.findById(requestId);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if (request.receiver.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to reject this request' });
        }

        request.status = 'rejected';
        await request.save();

        res.json({ message: 'Follow request rejected', request });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Status between LoggedInUser (Sender) and ProfileUser (Receiver)
exports.getFollowStatus = async (req, res) => {
    try {
        const { userId } = req.params;

        const request = await FollowRequest.findOne({
            sender: req.user._id,
            receiver: userId,
        });

        // Also check if they follow logged in user (Mutual check for Phase 4)
        const reverseRequest = await FollowRequest.findOne({
            sender: userId,
            receiver: req.user._id,
            status: 'accepted'
        });

        res.json({
            status: request ? request.status : 'none',
            requestId: request ? request._id : null,
            isFollowingMe: !!reverseRequest // For checking mutual later
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Pending Requests for LoggedInUser
exports.getPendingRequests = async (req, res) => {
    try {
        const requests = await FollowRequest.find({
            receiver: req.user._id,
            status: 'pending'
        }).populate('sender', 'username email');

        res.json({ requests });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get User Profile (Mock basic info + request check)
exports.getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}
