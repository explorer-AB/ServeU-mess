const LeaveRequest = require('../models/LeaveRequest');
const User = require('../models/User');

// @desc    Submit a leave request
// @route   POST /api/leaves
// @access  Private/Student
exports.submitLeave = async (req, res, next) => {
  const { startDate, endDate, reason } = req.body;

  try {
    if (!startDate || !endDate || !reason) {
      return res.status(400).json({ success: false, message: 'Please provide start date, end date, and reason' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start > end) {
      return res.status(400).json({ success: false, message: 'Start date cannot be after end date' });
    }

    // Check for overlapping approved/pending leave requests
    const overlapping = await LeaveRequest.findOne({
      studentId: req.user._id,
      status: { $in: ['pending', 'approved'] },
      $or: [
        { startDate: { $lte: end }, endDate: { $gte: start } },
      ],
    });

    if (overlapping) {
      return res.status(400).json({
        success: false,
        message: `You already have a leave request (${overlapping.status}) overlapping with this period`,
      });
    }

    const leave = await LeaveRequest.create({
      studentId: req.user._id,
      startDate: start,
      endDate: end,
      reason,
    });

    res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully',
      data: leave,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student's leave requests
// @route   GET /api/leaves/my-requests
// @access  Private/Student
exports.getMyLeaves = async (req, res, next) => {
  try {
    const leaves = await LeaveRequest.find({ studentId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: leaves });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all leave requests (Admin/Staff view)
// @route   GET /api/leaves
// @access  Private/Staff/Admin
exports.getAllLeaves = async (req, res, next) => {
  try {
    const leaves = await LeaveRequest.find({})
      .populate('studentId', 'name studentDetails email')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: leaves });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject a leave request
// @route   PATCH /api/leaves/:id/status
// @access  Private/Admin
exports.updateLeaveStatus = async (req, res, next) => {
  const { status, comments } = req.body; // status: approved | rejected

  try {
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const leave = await LeaveRequest.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    leave.status = status;
    leave.comments = comments || leave.comments;
    leave.approvedBy = req.user._id;

    await leave.save();

    res.status(200).json({
      success: true,
      message: `Leave request ${status} successfully`,
      data: leave,
    });
  } catch (error) {
    next(error);
  }
};
