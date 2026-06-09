const express = require('express');
const {
  submitComplaint,
  getMyComplaints,
  getAllComplaints,
  assignComplaint,
  resolveComplaint,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.route('/')
  .post(protect, authorize('student'), upload.single('image'), submitComplaint)
  .get(protect, authorize('staff', 'admin'), getAllComplaints);

router.get('/my-complaints', protect, authorize('student'), getMyComplaints);
router.patch('/:id/assign', protect, authorize('admin'), assignComplaint);
router.patch('/:id/resolve', protect, authorize('admin'), resolveComplaint);

module.exports = router;
