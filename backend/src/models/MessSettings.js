const mongoose = require('mongoose');

const recipeItemSchema = new mongoose.Schema({
  ingredientName: { type: String, required: true },
  amountGrams: { type: Number, required: true }, // amount in grams (or units) per student
});

const recipeMappingSchema = new mongoose.Schema({
  breakfast: [recipeItemSchema],
  lunch: [recipeItemSchema],
  dinner: [recipeItemSchema],
});

const messSettingsSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Mess name is required'],
      trim: true,
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    dailyRate: {
      type: Number,
      required: [true, 'Daily rate is required'],
      default: 120, // default rate per day in currency
    },
    lateFeeRate: {
      type: Number,
      required: [true, 'Late fee rate is required'],
      default: 50, // default flat rate late fee
    },
    recipeMapping: {
      type: recipeMappingSchema,
      default: () => ({
        breakfast: [
          { ingredientName: 'Rice', amountGrams: 50 },
          { ingredientName: 'Dal', amountGrams: 20 },
          { ingredientName: 'Vegetables', amountGrams: 50 },
        ],
        lunch: [
          { ingredientName: 'Rice', amountGrams: 200 },
          { ingredientName: 'Dal', amountGrams: 50 },
          { ingredientName: 'Vegetables', amountGrams: 100 },
        ],
        dinner: [
          { ingredientName: 'Rice', amountGrams: 150 },
          { ingredientName: 'Dal', amountGrams: 40 },
          { ingredientName: 'Vegetables', amountGrams: 80 },
        ],
      }),
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('MessSettings', messSettingsSchema);
