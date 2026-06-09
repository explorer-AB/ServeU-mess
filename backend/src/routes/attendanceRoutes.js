const express = require('express');
const {
  markAttendance,
  getAttendanceByDate,
  getMyAttendanceHistory,
  getAttendanceReport,
  scanQrAttendance,
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/mark', protect, authorize('staff', 'admin'), markAttendance);
router.post('/scan-qr', protect, authorize('staff', 'admin'), scanQrAttendance);
router.get('/date/:date', protect, authorize('staff', 'admin'), getAttendanceByDate);
router.get('/my-history', protect, authorize('student'), getMyAttendanceHistory);
router.get('/report', protect, authorize('admin'), getAttendanceReport);

module.exports = router;
