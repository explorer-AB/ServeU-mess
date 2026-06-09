const express = require('express');
const {
  submitLeave,
  getMyLeaves,
  getAllLeaves,
  updateLeaveStatus,
} = require('../controllers/leaveController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .post(protect, authorize('student'), submitLeave)
  .get(protect, authorize('staff', 'admin'), getAllLeaves);

router.get('/my-requests', protect, authorize('student'), getMyLeaves);
router.patch('/:id/status', protect, authorize('admin'), updateLeaveStatus);

module.exports = router;
