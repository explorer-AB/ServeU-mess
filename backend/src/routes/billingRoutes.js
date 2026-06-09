const express = require('express');
const {
  generateBills,
  getMyBills,
  getAllBills,
  payBill,
  verifyPayment,
  applyLateFee,
  updateBillStatus,
} = require('../controllers/billingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/generate', protect, authorize('admin'), generateBills);
router.get('/my-bills', protect, authorize('student'), getMyBills);
router.get('/', protect, authorize('admin'), getAllBills);
router.post('/:id/pay', protect, authorize('student'), payBill);
router.post('/verify-payment', protect, authorize('student'), verifyPayment);
router.post('/apply-late-fee', protect, authorize('admin'), applyLateFee);
router.put('/:id/status', protect, authorize('admin'), updateBillStatus);

module.exports = router;
