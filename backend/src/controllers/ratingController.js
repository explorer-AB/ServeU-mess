const FoodRating = require('../models/FoodRating');

// @desc    Submit a meal rating
// @route   POST /api/ratings
// @access  Private/Student
exports.submitRating = async (req, res, next) => {
  const { dateString, mealType, rating, comments } = req.body;

  try {
    if (!dateString || !mealType || !rating) {
      return res.status(400).json({ success: false, message: 'Please provide date string, meal type and rating' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    // Upsert rating (if already rated, update it)
    const foodRating = await FoodRating.findOneAndUpdate(
      { studentId: req.user._id, dateString, mealType },
      { rating, comments },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Rating submitted successfully',
      data: foodRating,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get average ratings for charts
// @route   GET /api/ratings/average
// @access  Private
exports.getAverageRatings = async (req, res, next) => {
  try {
    const averages = await FoodRating.aggregate([
      {
        $group: {
          _id: '$mealType',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: averages,
    });
  } catch (error) {
    next(error);
  }
};
