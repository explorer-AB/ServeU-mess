const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema(
  {
    dayOfWeek: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true,
      unique: true,
    },
    breakfast: {
      type: String,
      required: true,
      default: 'Poha, Sprouts, Tea',
    },
    lunch: {
      type: String,
      required: true,
      default: 'Rice, Dal, Mixed Veg Sabzi, Roti, Salad',
    },
    dinner: {
      type: String,
      required: true,
      default: 'Jeera Rice, Tadka Dal, Paneer Butter Masala, Roti, Kheer',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Menu', menuSchema);
