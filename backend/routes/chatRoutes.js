const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { getGroupMessages, sendGroupMessage, checkMembership } = require('../controllers/chatController');

router.get('/group/:category', protect, getGroupMessages);
router.post('/group/:category', protect, sendGroupMessage);
router.get('/membership/:category', protect, checkMembership);

// Private Chat
const { getPrivateMessages, sendPrivateMessage, reactToMessage } = require('../controllers/chatController');
router.get('/private/:userId', protect, getPrivateMessages);
router.post('/private/:userId', protect, sendPrivateMessage);
router.put('/react/:type/:messageId', protect, reactToMessage);

module.exports = router;
