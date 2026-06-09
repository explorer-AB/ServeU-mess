const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Menu = require('../models/Menu');
const Bill = require('../models/Bill');
const LeaveRequest = require('../models/LeaveRequest');
const Notification = require('../models/Notification');

// @desc    Get Student Dashboard Statistics & Info
// @route   GET /api/student/dashboard
// @access  Private/Student
exports.getDashboardData = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    // 1. Get today's menu
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDayName = days[new Date().getDay()];
    let todayMenu = await Menu.findOne({ dayOfWeek: currentDayName });

    if (!todayMenu) {
      // Default fallback
      todayMenu = {
        dayOfWeek: currentDayName,
        breakfast: 'Poha, Sprouts, Tea',
        lunch: 'Rice, Dal, Veggies, Chapati',
        dinner: 'Roti, Sabzi, Dal, Salad',
      };
    }

    // 2. Attendance Summary (Current Month)
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const attendanceRecords = await Attendance.find({
      studentId,
      date: { $gte: startOfMonth },
    });

    let breakfastCount = 0;
    let lunchCount = 0;
    let dinnerCount = 0;
    
    attendanceRecords.forEach((record) => {
      if (record.meals.breakfast) breakfastCount++;
      if (record.meals.lunch) lunchCount++;
      if (record.meals.dinner) dinnerCount++;
    });

    const attendanceSummary = {
      breakfast: breakfastCount,
      lunch: lunchCount,
      dinner: dinnerCount,
      totalMealsServed: breakfastCount + lunchCount + dinnerCount,
    };

    // 3. Current Bill (Most recent bill generated)
    const currentBill = await Bill.findOne({ studentId }).sort({ createdAt: -1 });

    // 4. Leave Status (Most recent leave request)
    const recentLeave = await LeaveRequest.findOne({ studentId }).sort({ createdAt: -1 });

    // 5. Notifications (Latest 5 notifications targetting student or all)
    const notifications = await Notification.find({
      targetRole: { $in: ['all', 'student'] },
    })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        welcomeCard: {
          _id: req.user._id,
          name: req.user.name,
          rollNo: req.user.studentDetails?.rollNo || 'N/A',
          roomNo: req.user.studentDetails?.roomNo || 'N/A',
        },
        todayMenu,
        attendanceSummary,
        currentBill,
        leaveStatus: recentLeave || null,
        notifications,
      },
    });
  } catch (error) {
    next(error);
  }
};
