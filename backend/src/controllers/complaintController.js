const Complaint = require('../models/Complaint');
const { uploadImage } = require('../services/cloudinary');

// @desc    Submit a complaint
// @route   POST /api/complaints
// @access  Private/Student
exports.submitComplaint = async (req, res, next) => {
  const { title, description } = req.body;

  try {
    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Please provide title and description' });
    }

    let imageUrl = '';
    if (req.file) {
      // Upload to Cloudinary (or mock fallback if credentials missing)
      imageUrl = await uploadImage(req.file.buffer);
    }

    const complaint = await Complaint.create({
      studentId: req.user._id,
      title,
      description,
      imageUrl,
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student's complaints
// @route   GET /api/complaints/my-complaints
// @access  Private/Student
exports.getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ studentId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: complaints });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all complaints (Admin/Staff view)
// @route   GET /api/complaints
// @access  Private/Staff/Admin
exports.getAllComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({})
      .populate('studentId', 'name studentDetails email')
      .populate('assignedTo', 'name role')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: complaints });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign a complaint to staff/admin
// @route   PATCH /api/complaints/:id/assign
// @access  Private/Admin
exports.assignComplaint = async (req, res, next) => {
  const { assignedTo } = req.body; // User ID of Staff or Admin

  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    complaint.assignedTo = assignedTo;
    complaint.status = 'assigned';
    await complaint.save();

    res.status(200).json({
      success: true,
      message: 'Complaint assigned successfully',
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resolve a complaint
// @route   PATCH /api/complaints/:id/resolve
// @access  Private/Admin
exports.resolveComplaint = async (req, res, next) => {
  const { resolutionDetails } = req.body;

  try {
    if (!resolutionDetails) {
      return res.status(400).json({ success: false, message: 'Please provide resolution details' });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    complaint.resolutionDetails = resolutionDetails;
    complaint.status = 'resolved';
    complaint.resolvedAt = new Date();
    await complaint.save();

    res.status(200).json({
      success: true,
      message: 'Complaint resolved successfully',
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};
