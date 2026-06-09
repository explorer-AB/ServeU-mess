const Razorpay = require('razorpay');
const crypto = require('crypto');
const dotenv = require('dotenv');

dotenv.config();

let razorpayInstance = null;
let isRazorpayConfigured = false;

if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
  isRazorpayConfigured = true;
} else {
  console.log('Razorpay credentials missing. Running in Mock Payment Mode.');
}

/**
 * Create a new billing order.
 * @param {number} amount - Amount in standard currency units (e.g., INR). Will be converted to paisa.
 * @param {string} receiptId - Bill ID reference.
 * @returns {Promise<object>} Razorpay or mock order.
 */
const createOrder = async (amount, receiptId) => {
  const amountInPaisa = Math.round(amount * 100);

  if (!isRazorpayConfigured) {
    // Return mock order object
    return {
      id: `order_mock_${Math.random().toString(36).substring(2, 15)}`,
      entity: 'order',
      amount: amountInPaisa,
      amount_paid: 0,
      amount_due: amountInPaisa,
      currency: 'INR',
      receipt: receiptId,
      status: 'created',
      mock: true,
    };
  }

  const options = {
    amount: amountInPaisa,
    currency: 'INR',
    receipt: receiptId,
  };

  try {
    const order = await razorpayInstance.orders.create(options);
    return order;
  } catch (error) {
    console.error('Razorpay Order Creation Error:', error);
    throw error;
  }
};

/**
 * Verify Razorpay payment signature
 * @param {string} orderId - Razorpay order ID.
 * @param {string} paymentId - Razorpay payment ID.
 * @param {string} signature - Razorpay signature.
 * @returns {boolean} True if verified or in mock mode.
 */
const verifySignature = (orderId, paymentId, signature) => {
  if (!isRazorpayConfigured || orderId.startsWith('order_mock_')) {
    return true; // Auto-verify in mock mode
  }

  const body = orderId + '|' + paymentId;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest('hex');

  return expectedSignature === signature;
};

module.exports = {
  createOrder,
  verifySignature,
  isRazorpayConfigured,
};
