const express = require('express');
const { createNotification, getNotifications } = require('../controllers/notificationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .post(protect, authorize('admin'), createNotification)
  .get(protect, getNotifications);

module.exports = router;
