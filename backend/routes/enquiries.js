const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const {
  createEnquiry,
  getAllEnquiries,
  getEnquiry,
  updateEnquiry,
  deleteEnquiry,
  toggleLike
} = require('../controllers/enquiryController');

// All routes require authentication
router.use(authMiddleware);

router.post('/', createEnquiry);
router.get('/', getAllEnquiries);
router.route('/:id').get(getEnquiry).put(updateEnquiry).delete(deleteEnquiry);
router.put('/:id/like', toggleLike);

module.exports = router;
