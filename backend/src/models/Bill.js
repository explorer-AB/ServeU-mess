const mongoose = require('mongoose');

const billSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    billingPeriod: {
      type: String,
      required: true, // e.g. "June 2026"
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    totalDays: {
      type: Number,
      required: true,
    },
    consumedDays: {
      type: Number,
      required: true, // totalDays minus approved leave days
    },
    dailyRate: {
      type: Number,
      required: true,
    },
    baseAmount: {
      type: Number,
      required: true, // consumedDays * dailyRate
    },
    lateFee: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: true, // baseAmount + lateFee
    },
    status: {
      type: String,
      enum: ['unpaid', 'paid', 'overdue'],
      default: 'unpaid',
    },
    invoicePdfUrl: {
      type: String,
      default: '',
    },
    paymentDetails: {
      orderId: { type: String, default: '' },
      paymentId: { type: String, default: '' },
      signature: { type: String, default: '' },
      paidAt: { type: Date },
    },
  },
  {
    timestamps: true,
  }
);

// One student has exactly one bill per billing period
billSchema.index({ studentId: 1, billingPeriod: 1 }, { unique: true });

module.exports = mongoose.model('Bill', billSchema);
