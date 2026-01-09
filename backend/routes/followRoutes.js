const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const {
    sendFollowRequest,
    acceptFollowRequest,
    rejectFollowRequest,
    getFollowStatus,
    getUserProfile,
    getPendingRequests
} = require('../controllers/followController');

router.post('/request', protect, sendFollowRequest);
router.put('/accept/:requestId', protect, acceptFollowRequest);
router.put('/reject/:requestId', protect, rejectFollowRequest);
router.get('/status/:userId', protect, getFollowStatus);
router.get('/requests/pending', protect, getPendingRequests); // Get pending requests for me
router.get('/profile/:id', protect, getUserProfile); // Helper to get user details

module.exports = router;
