const Attendance = require('../models/Attendance');
const Inventory = require('../models/Inventory');
const MessSettings = require('../models/MessSettings');
const User = require('../models/User');
const LeaveRequest = require('../models/LeaveRequest');

// Helper function to update inventory based on meal attendance marking
const adjustInventoryForMeal = async (ingredientName, amount, action, reason, userId) => {
  try {
    let item = await Inventory.findOne({ name: { $regex: new RegExp(`^${ingredientName}$`, 'i') } });
    if (!item) {
      // Create it if it doesn't exist
      item = new Inventory({
        name: ingredientName,
        quantity: 0,
        unit: 'grams',
      });
    }

    const change = action === 'consume' ? -amount : amount;
    item.quantity = Math.max(0, item.quantity + change);
    item.logs.push({
      action: action === 'consume' ? 'consume' : 'add',
      amount: change,
      reason,
      date: new Date(),
      updatedBy: userId,
    });

    await item.save();
  } catch (error) {
    console.error(`Error adjusting inventory for ${ingredientName}:`, error);
  }
};

// Helper to handle recipe inventory changes when a meal is toggled
const processMealAttendanceInventory = async (mealType, studentCount, isMarkedTrue, userId) => {
  // Find recipe mapping
  const settings = await MessSettings.findOne();
  if (!settings || !settings.recipeMapping) return;

  const recipes = settings.recipeMapping[mealType] || [];
  for (const recipe of recipes) {
    const totalGrams = recipe.amountGrams * studentCount;
    if (isMarkedTrue) {
      // Consume inventory
      await adjustInventoryForMeal(
        recipe.ingredientName,
        totalGrams,
        'consume',
        `Automated consumption: Marked ${mealType} attendance for ${studentCount} student(s)`,
        userId
      );
    } else {
      // Restore inventory (if attendance was unmarked)
      await adjustInventoryForMeal(
        recipe.ingredientName,
        totalGrams,
        'restore',
        `Reversal adjustment: Unmarked ${mealType} attendance for ${studentCount} student(s)`,
        userId
      );
    }
  }
};

// @desc    Mark or update attendance for a student
// @route   POST /api/attendance/mark
// @access  Private/Staff/Admin
exports.markAttendance = async (req, res, next) => {
  const { studentId, dateString, meals } = req.body; // meals: { breakfast: true/false, lunch: true/false, dinner: true/false }

  try {
    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const date = new Date(dateString);
    
    // Find existing attendance for this day
    let attendance = await Attendance.findOne({ studentId, dateString });

    if (!attendance) {
      // Create new record
      attendance = new Attendance({
        studentId,
        dateString,
        date,
        meals: {
          breakfast: false,
          lunch: false,
          dinner: false,
        },
        markedBy: req.user._id,
      });
    }

    // Determine changes to apply inventory updates
    const mealTypes = ['breakfast', 'lunch', 'dinner'];
    for (const meal of mealTypes) {
      if (meals[meal] !== undefined && meals[meal] !== attendance.meals[meal]) {
        const isMarked = meals[meal];
        attendance.meals[meal] = isMarked;
        
        // Trigger inventory depletion/restoration
        await processMealAttendanceInventory(meal, 1, isMarked, req.user._id);
      }
    }

    attendance.markedBy = req.user._id;
    await attendance.save();

    res.status(200).json({
      success: true,
      message: 'Attendance recorded successfully',
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get attendance for a specific date
// @route   GET /api/attendance/date/:date
// @access  Private/Staff/Admin
exports.getAttendanceByDate = async (req, res, next) => {
  const dateString = req.params.date; // "YYYY-MM-DD"

  try {
    const attendance = await Attendance.find({ dateString }).populate('studentId', 'name studentDetails email');
    res.status(200).json({ success: true, data: attendance });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current student's attendance history & stats
// @route   GET /api/attendance/my-history
// @access  Private/Student
exports.getMyAttendanceHistory = async (req, res, next) => {
  try {
    const history = await Attendance.find({ studentId: req.user._id }).sort({ date: -1 });

    // Calculate monthly stats
    const stats = {
      breakfastCount: 0,
      lunchCount: 0,
      dinnerCount: 0,
      totalMeals: 0,
    };

    history.forEach((record) => {
      if (record.meals.breakfast) {
        stats.breakfastCount++;
        stats.totalMeals++;
      }
      if (record.meals.lunch) {
        stats.lunchCount++;
        stats.totalMeals++;
      }
      if (record.meals.dinner) {
        stats.dinnerCount++;
        stats.totalMeals++;
      }
    });

    res.status(200).json({
      success: true,
      stats,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get attendance reports (Daily, Weekly, Monthly) for admin
// @route   GET /api/attendance/report
// @access  Private/Admin
exports.getAttendanceReport = async (req, res, next) => {
  const { type, startDate, endDate } = req.query; // type: daily | weekly | monthly

  try {
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const attendanceRecords = await Attendance.find({
      date: { $gte: start, $lte: end },
    }).populate('studentId', 'name studentDetails');

    // Aggregate statistics
    const totalStudents = await User.countDocuments({ role: 'student', status: 'active' });
    
    // Group by date
    const dateGroups = {};
    attendanceRecords.forEach((record) => {
      const dStr = record.dateString;
      if (!dateGroups[dStr]) {
        dateGroups[dStr] = { breakfast: 0, lunch: 0, dinner: 0 };
      }
      if (record.meals.breakfast) dateGroups[dStr].breakfast++;
      if (record.meals.lunch) dateGroups[dStr].lunch++;
      if (record.meals.dinner) dateGroups[dStr].dinner++;
    });

    const reportData = Object.keys(dateGroups).map((date) => ({
      date,
      breakfast: dateGroups[date].breakfast,
      lunch: dateGroups[date].lunch,
      dinner: dateGroups[date].dinner,
      totalStudents,
    }));

    res.status(200).json({
      success: true,
      data: {
        totalRecords: attendanceRecords.length,
        report: reportData.sort((a, b) => new Date(a.date) - new Date(b.date)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Scan student QR code to mark attendance for current meal timing
// @route   POST /api/attendance/scan-qr
// @access  Private/Staff/Admin
exports.scanQrAttendance = async (req, res, next) => {
  const { studentId } = req.body;

  try {
    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Student ID is required' });
    }

    // 1. Verify student exists and has 'student' role
    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ success: false, message: 'Student not found or invalid QR code' });
    }

    // 2. Detect meal type based on local server hours and minutes
    const now = new Date();
    const hour = now.getHours();
    const minute = now.getMinutes();
    const currentMinutes = hour * 60 + minute;
    let mealType = null;

    // Breakfast: 8:00 AM - 10:30 AM (480 to 630 minutes)
    if (currentMinutes >= 480 && currentMinutes <= 630) {
      mealType = 'breakfast';
    }
    // Lunch: 12:30 PM - 2:30 PM (750 to 870 minutes)
    else if (currentMinutes >= 750 && currentMinutes <= 870) {
      mealType = 'lunch';
    }
    // Dinner: 8:00 PM - 10:00 PM (1200 to 1320 minutes)
    else if (currentMinutes >= 1200 && currentMinutes <= 1320) {
      mealType = 'dinner';
    }

    if (!mealType) {
      const displayTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
      return res.status(400).json({
        success: false,
        message: `No active meal timing found for scanning. Current time (${displayTime}) is outside Breakfast (8:00 - 10:30 AM), Lunch (12:30 - 2:30 PM), or Dinner (8:00 - 10:00 PM) slots. Please use manual attendance overrides.`,
      });
    }

    // 3. Format today's dateString as YYYY-MM-DD
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const dateString = `${year}-${month}-${day}`;
    const date = new Date(dateString);

    // 4. Check if student is on approved leave today
    const startOfToday = new Date(date);
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date(date);
    endOfToday.setHours(23, 59, 59, 999);

    const activeLeave = await LeaveRequest.findOne({
      studentId,
      status: 'approved',
      startDate: { $lte: endOfToday },
      endDate: { $gte: startOfToday },
    });

    let warningMessage = null;
    if (activeLeave) {
      warningMessage = `Student is currently on an approved leave.`;
    }

    // 5. Locate or create today's attendance record
    let attendance = await Attendance.findOne({ studentId, dateString });

    if (!attendance) {
      attendance = new Attendance({
        studentId,
        dateString,
        date,
        meals: {
          breakfast: false,
          lunch: false,
          dinner: false,
        },
        markedBy: req.user._id,
      });
    }

    // 6. Check if already marked present for this meal
    if (attendance.meals[mealType]) {
      return res.status(200).json({
        success: true,
        alreadyMarked: true,
        message: `${student.name}'s ${mealType} attendance is already marked for today.`,
        data: attendance,
        student: {
          name: student.name,
          rollNo: student.studentDetails?.rollNo || 'N/A',
          roomNo: student.studentDetails?.roomNo || 'N/A',
          mealType,
        },
      });
    }

    // 7. Toggle meal to true, record markedBy, run recipe depletion
    attendance.meals[mealType] = true;
    attendance.markedBy = req.user._id;

    await processMealAttendanceInventory(mealType, 1, true, req.user._id);
    await attendance.save();

    res.status(200).json({
      success: true,
      message: `${student.name}'s ${mealType} attendance marked successfully!`,
      warning: warningMessage,
      data: attendance,
      student: {
        name: student.name,
        rollNo: student.studentDetails?.rollNo || 'N/A',
        roomNo: student.studentDetails?.roomNo || 'N/A',
        mealType,
      },
    });
  } catch (error) {
    next(error);
  }
};
