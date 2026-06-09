const express = require('express');
const { getDashboardData } = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/dashboard', protect, authorize('student'), getDashboardData);

module.exports = router;
