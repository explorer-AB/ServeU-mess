const express = require('express');
const { login, registerStudent, registerStaff, getMe, updatePassword } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');
const { authLimiter } = require('../middleware/limiter');

const router = express.Router();

router.post('/login', authLimiter, login);
router.post('/register-student', protect, authorize('admin'), registerStudent);
router.post('/register-staff', protect, authorize('admin'), registerStaff);
router.get('/me', protect, getMe);
router.put('/update-password', protect, updatePassword);

module.exports = router;
