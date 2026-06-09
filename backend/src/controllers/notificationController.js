const Notification = require('../models/Notification');

// @desc    Send / Create Announcement (Admin only)
// @route   POST /api/notifications
// @access  Private/Admin
exports.createNotification = async (req, res, next) => {
  const { title, message, targetRole } = req.body;

  try {
    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Please provide title and message' });
    }

    const notification = await Notification.create({
      title,
      message,
      targetRole: targetRole || 'all',
      sentBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Announcement sent successfully',
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get announcements based on user role
// @route   GET /api/notifications
// @access  Private
exports.getNotifications = async (req, res, next) => {
  try {
    const roles = ['all', req.user.role];
    const notifications = await Notification.find({ targetRole: { $in: roles } })
      .populate('sentBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: notifications,
    });
  } catch (error) {
    next(error);
  }
};
