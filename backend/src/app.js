const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch (e) {
  console.warn('Could not set custom DNS servers:', e.message);
}
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Route files
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const studentRoutes = require('./routes/studentRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const ratingRoutes = require('./routes/ratingRoutes');
const billingRoutes = require('./routes/billingRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const aiRoutes = require('./routes/aiRoutes');

// Middlewares
const errorHandler = require('./middleware/error');
const { apiLimiter } = require('./middleware/limiter');

const app = express();

// Security HTTP headers
app.use(helmet({
  crossOriginResourcePolicy: false, // Allow local files static loading
}));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use(cors());

// Dev logging middleware
if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
  app.use(morgan('dev'));
}

// Serve public static folder (for invoices PDF)
app.use('/public', express.static(path.join(__dirname, '..', 'public')));

// Apply rate limiter to all routes
app.use('/api', apiLimiter);

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai', aiRoutes);

// Base route health check
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'ServeU Backend API is healthy.' });
});

// Error handler middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/serveu-ai';

const User = require('./models/User');
const MessSettings = require('./models/MessSettings');

const bootstrapAdmin = async () => {
  try {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount === 0) {
      console.log('No admin user found in database. Bootstrapping default admin from environment variables...');
      
      const adminName = process.env.DEFAULT_ADMIN_NAME || 'ServeU Administrator';
      const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@serveu.com';
      const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'password123';

      // 1. Create Admin User
      const admin = await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      });

      // 2. Create Default Mess Settings for the admin
      const settings = await MessSettings.create({
        name: `${adminName}'s Hostel Mess`,
        adminId: admin._id,
        dailyRate: 150,
        lateFeeRate: 50,
        recipeMapping: {
          breakfast: [],
          lunch: [],
          dinner: [],
        },
      });

      // 3. Link messId to admin
      admin.messId = settings._id;
      await admin.save();

      console.log('----------------------------------------------------');
      console.log(`Default admin account bootstrapped successfully:`);
      console.log(`Email: ${adminEmail}`);
      console.log(`Name:  ${adminName}`);
      console.log('----------------------------------------------------');
    }
  } catch (error) {
    console.error('Error bootstrapping admin user:', error);
  }
};

// Connect to database & start server
const startServer = async () => {
  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB database connected successfully.');

    // Bootstrap default admin if database is empty
    await bootstrapAdmin();

    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = app;
