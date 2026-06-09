const mongoose = require('mongoose');

const inventoryLogSchema = new mongoose.Schema({
  action: {
    type: String,
    enum: ['add', 'consume', 'adjust'],
    required: true,
  },
  amount: {
    type: Number, // positive for add, negative for consume
    required: true,
  },
  reason: {
    type: String,
    default: '',
  },
  date: {
    type: Date,
    default: Date.now,
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
});

const inventorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Ingredient name is required'],
      unique: true,
      trim: true,
    },
    quantity: {
      type: Number, // stored in grams or base unit
      required: [true, 'Quantity is required'],
      default: 0,
    },
    unit: {
      type: String,
      enum: ['kg', 'grams', 'liters', 'pieces'],
      default: 'grams',
    },
    minThreshold: {
      type: Number, // warning threshold in grams/units
      default: 5000, // 5kg default
    },
    logs: [inventoryLogSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Inventory', inventorySchema);
