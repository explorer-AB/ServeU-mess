const Attendance = require('../models/Attendance');
const User = require('../models/User');
const LeaveRequest = require('../models/LeaveRequest');
const MessSettings = require('../models/MessSettings');
const axios = require('axios');

// @desc    Get AI Predictions from FastAPI microservice
// @route   GET /api/admin/ai-predictions
// @access  Private/Admin
exports.getPredictions = async (req, res, next) => {
  try {
    const today = new Date();
    
    // 1. Fetch total active students count
    const totalActiveStudents = await User.countDocuments({ role: 'student', status: 'active' });

    // 2. Fetch tomorrow's approved leaves count
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const tomorrowEnd = new Date(tomorrow);
    tomorrowEnd.setHours(23, 59, 59, 999);

    const activeLeaves = await LeaveRequest.countDocuments({
      status: 'approved',
      startDate: { $lte: tomorrowEnd },
      endDate: { $gte: tomorrow },
    });

    // 3. Fetch past 15 days attendance history
    const fifteenDaysAgo = new Date();
    fifteenDaysAgo.setDate(today.getDate() - 15);
    fifteenDaysAgo.setHours(0, 0, 0, 0);

    const attendanceRecords = await Attendance.find({
      date: { $gte: fifteenDaysAgo, $lte: today },
    });

    // Group attendance by date and day of week
    const grouped = {};
    attendanceRecords.forEach((record) => {
      const dateStr = record.dateString;
      if (!grouped[dateStr]) {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayOfWeek = days[new Date(record.date).getDay()];
        grouped[dateStr] = {
          date: dateStr,
          day_of_week: dayOfWeek,
          breakfast: 0,
          lunch: 0,
          dinner: 0,
          total_students: totalActiveStudents,
        };
      }
      if (record.meals.breakfast) grouped[dateStr].breakfast++;
      if (record.meals.lunch) grouped[dateStr].lunch++;
      if (record.meals.dinner) grouped[dateStr].dinner++;
    });

    // Convert grouped object to sorted array
    const historyData = Object.values(grouped).sort((a, b) => new Date(a.date) - new Date(b.date));

    // 4. Load recipe mappings from MessSettings
    const settings = await MessSettings.findOne() || {
      recipeMapping: {
        breakfast: [{ ingredientName: 'Rice', amountGrams: 50 }, { ingredientName: 'Dal', amountGrams: 20 }, { ingredientName: 'Vegetables', amountGrams: 50 }],
        lunch: [{ ingredientName: 'Rice', amountGrams: 200 }, { ingredientName: 'Dal', amountGrams: 50 }, { ingredientName: 'Vegetables', amountGrams: 100 }],
        dinner: [{ ingredientName: 'Rice', amountGrams: 150 }, { ingredientName: 'Dal', amountGrams: 40 }, { ingredientName: 'Vegetables', amountGrams: 80 }],
      },
    };

    const payload = {
      history: historyData,
      activeLeaves,
      totalActiveStudents,
      recipeMapping: settings.recipeMapping,
    };

    // 5. POST to FastAPI AI microservice
    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    
    try {
      const response = await axios.post(`${aiServiceUrl}/predict`, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 4000, // 4s timeout
      });

      res.status(200).json(response.data);
    } catch (error) {
      console.warn('FastAPI AI Service connection failed. Serving backend fallback predictions.');
      
      // Fallback calculations directly in JS if FastAPI is down
      const expectedAttendance = Math.max(0, totalActiveStudents - activeLeaves);
      const riceKg = (expectedAttendance * 200) / 1000;
      const dalKg = (expectedAttendance * 50) / 1000;
      const vegKg = (expectedAttendance * 100) / 1000;
      
      const wasteRiskScore = activeLeaves > 0 ? 15 : 5;

      res.status(200).json({
        success: true,
        data: {
          expectedAttendance,
          requirements: {
            riceKg,
            dalKg,
            vegKg,
          },
          wasteRiskScore,
          recommendations: [
            "[Fallback Mode] FastAPI server connection timeout. Using rule-based forecasting.",
            `Adjust food preparations for tomorrow by subtracting ${activeLeaves} leaves.`,
            `Prepare exactly ${riceKg.toFixed(1)} kg of Rice for Lunch based on student recipes.`,
          ],
        },
      });
    }
  } catch (error) {
    next(error);
  }
};
