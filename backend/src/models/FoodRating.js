const mongoose = require('mongoose');

const foodRatingSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    dateString: {
      type: String,
      required: true, // "YYYY-MM-DD"
    },
    mealType: {
      type: String,
      enum: ['breakfast', 'lunch', 'dinner'],
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comments: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// One student can rate each meal type once per day
foodRatingSchema.index({ studentId: 1, dateString: 1, mealType: 1 }, { unique: true });

module.exports = mongoose.model('FoodRating', foodRatingSchema);
