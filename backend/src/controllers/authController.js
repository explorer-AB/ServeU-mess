const jwt = require('jsonwebtoken');
const User = require('../models/User');
const MessSettings = require('../models/MessSettings');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'super_secret_jwt_sign_key_for_serveu_ai_production',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (user.status === 'deactivated') {
      return res.status(403).json({ success: false, message: 'Your account is deactivated' });
    }

    // Check if password matches
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Find if mess settings exists for the admin (or user)
    let messSettings = null;
    if (user.role === 'admin') {
      messSettings = await MessSettings.findOne({ adminId: user._id });
      if (!messSettings) {
        // Initialize mess setting for the admin
        messSettings = await MessSettings.create({
          name: `${user.name}'s Mess`,
          adminId: user._id,
        });
      }
      user.messId = messSettings._id;
      await user.save();
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        messId: user.messId || (messSettings ? messSettings._id : null),
        studentDetails: user.studentDetails,
        staffDetails: user.staffDetails,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register a new student (Admin only)
// @route   POST /api/auth/register-student
// @access  Private/Admin
exports.registerStudent = async (req, res, next) => {
  const { name, email, password, rollNo, roomNo, hostelName } = req.body;

  try {
    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Find the admin's mess settings to link
    const adminSettings = await MessSettings.findOne({ adminId: req.user._id });
    const messId = adminSettings ? adminSettings._id : null;

    // Create student
    const student = await User.create({
      name,
      email,
      password,
      role: 'student',
      messId,
      studentDetails: {
        rollNo,
        roomNo,
        hostelName,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Student account created successfully',
      data: {
        _id: student._id,
        name: student.name,
        email: student.email,
        role: student.role,
        studentDetails: student.studentDetails,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register a new staff member (Admin only)
// @route   POST /api/auth/register-staff
// @access  Private/Admin
exports.registerStaff = async (req, res, next) => {
  const { name, email, password, designation } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Find the admin's mess settings to link
    const adminSettings = await MessSettings.findOne({ adminId: req.user._id });
    const messId = adminSettings ? adminSettings._id : null;

    // Create staff
    const staff = await User.create({
      name,
      email,
      password,
      role: 'staff',
      messId,
      staffDetails: {
        designation,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Staff account created successfully',
      data: {
        _id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        staffDetails: staff.staffDetails,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user password
// @route   PUT /api/auth/update-password
// @access  Private
exports.updatePassword = async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  try {
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide current and new passwords' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long' });
    }

    // Find user by ID and select password
    const user = await User.findById(req.user.id).select('+password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Verify current password matches
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Incorrect current password' });
    }

    // Set new password (will be hashed by pre-save hook)
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    next(error);
  }
};
