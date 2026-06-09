const Bill = require('../models/Bill');
const User = require('../models/User');
const LeaveRequest = require('../models/LeaveRequest');
const MessSettings = require('../models/MessSettings');
const { generateInvoicePdf } = require('../services/pdfGenerator');
const { createOrder, verifySignature } = require('../services/razorpay');

// Helper: Calculate overlap days between two date ranges
const getOverlapDays = (startA, endA, startB, endB) => {
  const start = new Date(Math.max(startA.getTime(), startB.getTime()));
  const end = new Date(Math.min(endA.getTime(), endB.getTime()));

  // Normalize dates to midnight to avoid hour differences
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  if (start <= end) {
    const diffTime = Math.abs(end - start);
    return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }
  return 0;
};

// @desc    Generate bill for a student (or all active students)
// @route   POST /api/billing/generate
// @access  Private/Admin
exports.generateBills = async (req, res, next) => {
  const { studentId, billingPeriod, startDate, endDate, lateFee } = req.body;

  try {
    if (!billingPeriod || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Please provide billing period, start date, and end date' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    if (start > end) {
      return res.status(400).json({ success: false, message: 'Start date cannot be after end date' });
    }

    // Total days in period
    const totalDays = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;

    // Get daily rate
    const settings = await MessSettings.findOne() || { dailyRate: 120, lateFeeRate: 50 };
    const dailyRate = settings.dailyRate;

    // Determine students list
    let students = [];
    if (studentId) {
      const student = await User.findOne({ _id: studentId, role: 'student' });
      if (!student) {
        return res.status(404).json({ success: false, message: 'Student not found' });
      }
      students = [student];
    } else {
      // Generate for all active students
      students = await User.find({ role: 'student', status: 'active' });
    }

    const createdBills = [];

    for (const student of students) {
      // Find approved leave requests in this range
      const approvedLeaves = await LeaveRequest.find({
        studentId: student._id,
        status: 'approved',
        startDate: { $lte: end },
        endDate: { $gte: start },
      });

      // Calculate total leave days overlapping with billing period
      let leaveDays = 0;
      approvedLeaves.forEach((leave) => {
        leaveDays += getOverlapDays(start, end, leave.startDate, leave.endDate);
      });

      const consumedDays = Math.max(0, totalDays - leaveDays);
      const baseAmount = consumedDays * dailyRate;
      const initialLateFee = lateFee || 0;
      const totalAmount = baseAmount + initialLateFee;

      // Check if bill already exists for this student & period
      let bill = await Bill.findOne({ studentId: student._id, billingPeriod });

      if (bill) {
        // Update existing bill if unpaid
        if (bill.status !== 'paid') {
          bill.startDate = start;
          bill.endDate = end;
          bill.totalDays = totalDays;
          bill.consumedDays = consumedDays;
          bill.dailyRate = dailyRate;
          bill.baseAmount = baseAmount;
          bill.lateFee = initialLateFee;
          bill.totalAmount = totalAmount;
          await bill.save();
        }
      } else {
        // Create new bill
        bill = await Bill.create({
          studentId: student._id,
          billingPeriod,
          startDate: start,
          endDate: end,
          totalDays,
          consumedDays,
          dailyRate,
          baseAmount,
          lateFee: initialLateFee,
          totalAmount,
          status: 'unpaid',
        });
      }

      // Generate invoice PDF
      const populatedBill = await Bill.findById(bill._id).populate('studentId');
      const pdfPath = await generateInvoicePdf(populatedBill);
      bill.invoicePdfUrl = pdfPath;
      await bill.save();

      createdBills.push(bill);
    }

    res.status(200).json({
      success: true,
      message: `Successfully generated/updated ${createdBills.length} bill(s)`,
      data: createdBills,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current student's bills
// @route   GET /api/billing/my-bills
// @access  Private/Student
exports.getMyBills = async (req, res, next) => {
  try {
    const bills = await Bill.find({ studentId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: bills });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bills (Admin view)
// @route   GET /api/billing
// @access  Private/Admin
exports.getAllBills = async (req, res, next) => {
  try {
    const bills = await Bill.find({})
      .populate('studentId', 'name studentDetails email')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: bills });
  } catch (error) {
    next(error);
  }
};

// @desc    Create Razorpay Order for a bill payment
// @route   POST /api/billing/:id/pay
// @access  Private/Student
exports.payBill = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found' });
    }

    if (bill.status === 'paid') {
      return res.status(400).json({ success: false, message: 'Bill is already paid' });
    }

    // Create Razorpay Order
    const order = await createOrder(bill.totalAmount, bill._id.toString());
    
    // Save order ID to bill
    bill.paymentDetails.orderId = order.id;
    await bill.save();

    res.status(200).json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock_keys',
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Razorpay Payment signature
// @route   POST /api/billing/verify-payment
// @access  Private/Student
exports.verifyPayment = async (req, res, next) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, billId } = req.body;

  try {
    if (!razorpay_order_id || !razorpay_payment_id || !billId) {
      return res.status(400).json({ success: false, message: 'Payment verification data is missing' });
    }

    // Verify signature
    const isValid = verifySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);

    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    // Update bill
    const bill = await Bill.findById(billId).populate('studentId');
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found' });
    }

    bill.status = 'paid';
    bill.paymentDetails.paymentId = razorpay_payment_id;
    bill.paymentDetails.signature = razorpay_signature || 'MOCK_SIGNATURE';
    bill.paymentDetails.paidAt = new Date();

    // Regenerate invoice PDF to display PAID status
    const pdfPath = await generateInvoicePdf(bill);
    bill.invoicePdfUrl = pdfPath;
    await bill.save();

    res.status(200).json({
      success: true,
      message: 'Payment verified and updated successfully',
      data: bill,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Apply late fee to unpaid bills
// @route   POST /api/billing/apply-late-fee
// @access  Private/Admin
exports.applyLateFee = async (req, res, next) => {
  const { billingPeriod } = req.body;

  try {
    if (!billingPeriod) {
      return res.status(400).json({ success: false, message: 'Please provide billing period' });
    }

    const settings = await MessSettings.findOne() || { lateFeeRate: 50 };
    const lateFee = settings.lateFeeRate;

    // Find all unpaid bills in this period
    const bills = await Bill.find({ billingPeriod, status: 'unpaid' }).populate('studentId');

    for (const bill of bills) {
      bill.lateFee += lateFee;
      bill.totalAmount += lateFee;

      // Regenerate invoice PDF
      const pdfPath = await generateInvoicePdf(bill);
      bill.invoicePdfUrl = pdfPath;
      await bill.save();
    }

    res.status(200).json({
      success: true,
      message: `Late fee of INR ${lateFee} applied to ${bills.length} unpaid bill(s)`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Manually update bill status (e.g. record Cash payment)
// @route   PUT /api/billing/:id/status
// @access  Private/Admin
exports.updateBillStatus = async (req, res, next) => {
  const { status } = req.body; // status: paid | unpaid

  try {
    if (!['paid', 'unpaid'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid billing status' });
    }

    const bill = await Bill.findById(req.params.id).populate('studentId');
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found' });
    }

    bill.status = status;
    if (status === 'paid') {
      bill.paymentDetails = {
        orderId: 'MANUAL_CASH_ORDER',
        paymentId: `CASH_PMT_${Date.now().toString().slice(-6)}`,
        signature: 'MANUAL_RECORD',
        paidAt: new Date(),
      };
    } else {
      bill.paymentDetails = {};
    }

    // Regenerate invoice PDF with new status
    const pdfPath = await generateInvoicePdf(bill);
    bill.invoicePdfUrl = pdfPath;
    await bill.save();

    res.status(200).json({
      success: true,
      message: `Bill marked as ${status} successfully.`,
      data: bill,
    });
  } catch (error) {
    next(error);
  }
};
