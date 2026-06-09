const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch (e) {
  console.warn('Could not set custom DNS servers:', e.message);
}
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const MessSettings = require('./models/MessSettings');
const Menu = require('./models/Menu');
const Inventory = require('./models/Inventory');
const Attendance = require('./models/Attendance');
const LeaveRequest = require('./models/LeaveRequest');
const Complaint = require('./models/Complaint');
const FoodRating = require('./models/FoodRating');
const Bill = require('./models/Bill');
const { generateInvoicePdf } = require('./services/pdfGenerator');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/serveu-ai';

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to database for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await MessSettings.deleteMany({});
    await Menu.deleteMany({});
    await Inventory.deleteMany({});
    await Attendance.deleteMany({});
    await LeaveRequest.deleteMany({});
    await Complaint.deleteMany({});
    await FoodRating.deleteMany({});
    await Bill.deleteMany({});

    console.log('Cleared existing collections.');

    // 1. Seed Admin
    const admin = await User.create({
      name: 'Aditya Sharma',
      email: 'admin@serveu.com',
      password: 'password123',
      role: 'admin',
    });
    console.log('Seeded Admin: admin@serveu.com / password123');

    // 2. Create Mess Settings
    const settings = await MessSettings.create({
      name: 'Emerald Premium Hostel Mess',
      adminId: admin._id,
      dailyRate: 150,
      lateFeeRate: 50,
      recipeMapping: {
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
      },
    });
    console.log('Seeded Mess Settings.');

    // Link messId to admin
    admin.messId = settings._id;
    await admin.save();

    // 3. Seed Staff
    const staff = await User.create({
      name: 'Rajesh Kumar',
      email: 'staff@serveu.com',
      password: 'password123',
      role: 'staff',
      messId: settings._id,
      staffDetails: {
        designation: 'Mess Supervisor',
      },
    });
    console.log('Seeded Staff: staff@serveu.com / password123');

    // 4. Seed Students
    const studentsData = [
      {
        name: 'Abhinav Singh',
        email: 'student1@serveu.com',
        password: 'password123',
        role: 'student',
        messId: settings._id,
        studentDetails: { rollNo: '22CS1023', roomNo: 'A-204', hostelName: 'Emerald Block A' },
      },
      {
        name: 'Rohan Mehta',
        email: 'student2@serveu.com',
        password: 'password123',
        role: 'student',
        messId: settings._id,
        studentDetails: { rollNo: '22CS1045', roomNo: 'A-205', hostelName: 'Emerald Block A' },
      },
      {
        name: 'Sneha Patel',
        email: 'student3@serveu.com',
        password: 'password123',
        role: 'student',
        messId: settings._id,
        studentDetails: { rollNo: '22EE2011', roomNo: 'B-108', hostelName: 'Emerald Block B' },
      },
      {
        name: 'Priya Sharma',
        email: 'student4@serveu.com',
        password: 'password123',
        role: 'student',
        messId: settings._id,
        studentDetails: { rollNo: '22EC3022', roomNo: 'B-109', hostelName: 'Emerald Block B' },
      },
      {
        name: 'Vikram Malhotra',
        email: 'student5@serveu.com',
        password: 'password123',
        role: 'student',
        messId: settings._id,
        studentDetails: { rollNo: '22ME4088', roomNo: 'C-301', hostelName: 'Emerald Block C' },
      },
    ];

    const students = await User.create(studentsData);
    console.log(`Seeded ${students.length} Students.`);

    // 5. Seed Weekly Menu
    const menus = [
      { dayOfWeek: 'Monday', breakfast: 'Idli Sambhar, Fruit Juice', lunch: 'Roti, Dal Tadka, Aloo Gobhi, Rice', dinner: 'Roti, Veg Kadai, Jeera Rice, Salad' },
      { dayOfWeek: 'Tuesday', breakfast: 'Aloo Paratha, Curd, Tea', lunch: 'Roti, Rajma, Mix Veg Sabzi, Jeera Rice', dinner: 'Roti, Paneer Masala, Rice, Custard' },
      { dayOfWeek: 'Wednesday', breakfast: 'Poha, Sev, Sprouts, Milk', lunch: 'Roti, Chana Masala, Bhindi Fry, Rice', dinner: 'Egg Curry / Paneer Bhurji, Rice, Roti, Ice Cream' },
      { dayOfWeek: 'Thursday', breakfast: 'Bread Butter Jam, Omelette, Coffee', lunch: 'Roti, Dal Makhani, Baingan Bharta, Rice', dinner: 'Roti, Mix Veg Kofta, Pulao, Salad' },
      { dayOfWeek: 'Friday', breakfast: 'Uttapam, Coconut Chutney, Tea', lunch: 'Roti, White Chola, Kadhi Pakora, Rice', dinner: 'Veg Biryani, Raita, Gulab Jamun' },
      { dayOfWeek: 'Saturday', breakfast: 'Methi Thepla, Pickle, Milk', lunch: 'Roti, Black Masoor Dal, Aloo Shimlamirch, Rice', dinner: 'Roti, Kadhai Paneer, Rice, Kheer' },
      { dayOfWeek: 'Sunday', breakfast: 'Poori Bhaji, Halwa, Coffee', lunch: 'Special Veg Pulao, Paneer Do Pyaza, Naan, Salad', dinner: 'Roti, Dal Fry, Jeera Aloo, Rice' },
    ];

    await Menu.create(menus);
    console.log('Seeded 7 Days Weekly Menu.');

    // 6. Seed Inventory Items (Stock stored in grams/units)
    const inventoryItems = [
      { name: 'Rice', quantity: 150000, unit: 'grams', minThreshold: 30000 }, // 150kg
      { name: 'Dal', quantity: 60000, unit: 'grams', minThreshold: 15000 },  // 60kg
      { name: 'Vegetables', quantity: 80000, unit: 'grams', minThreshold: 20000 }, // 80kg
      { name: 'Paneer', quantity: 12000, unit: 'grams', minThreshold: 5000 },  // 12kg
      { name: 'Cooking Oil', quantity: 35000, unit: 'liters', minThreshold: 10000 }, // 35L
      { name: 'Spices', quantity: 8000, unit: 'grams', minThreshold: 2000 },   // 8kg
    ];

    await Inventory.create(inventoryItems);
    console.log('Seeded Inventory Items.');

    // 7. Seed Past 15 Days Attendance (for charts and ML prediction)
    // To make predictions sensible, let's create a patterns:
    // Attendance is high on weekdays, lower on weekends.
    // Sneha Patel goes on leave occasionally.
    const today = new Date();
    const attendanceRecords = [];
    const ratingRecords = [];

    for (let i = 15; i >= 0; i--) {
      const currentDate = new Date();
      currentDate.setDate(today.getDate() - i);
      const dateString = currentDate.toISOString().split('T')[0];
      const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6;

      for (const student of students) {
        // Skip attendance if student is on leave (we will seed leaves below)
        // Let's assume Student 3 (Sneha) was on leave from 5 days ago to 2 days ago
        if (student.email === 'student3@serveu.com' && i >= 2 && i <= 5) {
          continue;
        }

        // Random checkins (Weekends have ~60% checkin, Weekdays have ~90%)
        const skipProb = isWeekend ? 0.4 : 0.1;
        const attendedBreakfast = Math.random() > skipProb;
        const attendedLunch = Math.random() > skipProb;
        const attendedDinner = Math.random() > (skipProb + 0.05);

        if (attendedBreakfast || attendedLunch || attendedDinner) {
          attendanceRecords.push({
            studentId: student._id,
            dateString,
            date: currentDate,
            meals: {
              breakfast: attendedBreakfast,
              lunch: attendedLunch,
              dinner: attendedDinner,
            },
            markedBy: staff._id,
          });

          // Seed ratings randomly for some meals
          if (Math.random() > 0.6) {
            const meals = ['breakfast', 'lunch', 'dinner'];
            const mealType = meals[Math.floor(Math.random() * 3)];
            ratingRecords.push({
              studentId: student._id,
              dateString,
              mealType,
              rating: Math.floor(Math.random() * 2) + 4, // rating 4 or 5
              comments: Math.random() > 0.5 ? 'Very tasty food!' : 'Healthy and fresh.',
            });
          }
        }
      }
    }

    await Attendance.create(attendanceRecords);
    await FoodRating.create(ratingRecords);
    console.log(`Seeded ${attendanceRecords.length} Attendance records and ${ratingRecords.length} Food Ratings.`);

    // 8. Seed Leave Requests
    const leaves = [
      {
        studentId: students[2]._id, // Sneha
        startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5),
        endDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2),
        reason: 'Going home for sister wedding',
        status: 'approved',
        approvedBy: admin._id,
        comments: 'Approved. Enjoy the wedding.',
      },
      {
        studentId: students[0]._id, // Abhinav
        startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2),
        endDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 4),
        reason: 'Fever and sickness. Doctors rest.',
        status: 'pending',
      },
    ];

    await LeaveRequest.create(leaves);
    console.log('Seeded Leave Requests.');

    // 9. Seed Complaints
    const complaints = [
      {
        studentId: students[1]._id,
        title: 'Water dispenser not cooling',
        description: 'The water dispenser in Block A lobby is not cooling water for the last two days. It is very hot outside.',
        status: 'assigned',
        assignedTo: staff._id,
      },
      {
        studentId: students[4]._id,
        title: 'Insects found in dinner salad',
        description: 'Yesterday evening I noticed small insects crawling in the cabbage salad. Please improve washing hygiene.',
        status: 'pending',
      },
      {
        studentId: students[0]._id,
        title: 'Torn curtains in room A-204',
        description: 'The curtains provided in room A-204 are torn and require immediate replacement.',
        status: 'resolved',
        resolutionDetails: 'New curtains fitted by warden on 02 June.',
        resolvedAt: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1),
      },
    ];

    await Complaint.create(complaints);
    console.log('Seeded Complaints.');

    // 10. Seed Bills for previous month
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    const lastMonthStr = lastMonth.toLocaleString('default', { month: 'long', year: 'numeric' }); // e.g. "May 2026"

    const startOfLastMonth = new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1);
    const endOfLastMonth = new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0);
    const totalDaysInLastMonth = endOfLastMonth.getDate();

    const bills = [];
    for (const student of students) {
      // Assume student 3 had 3 days leave last month
      const leafDays = student.email === 'student3@serveu.com' ? 3 : 0;
      const consumedDays = totalDaysInLastMonth - leafDays;
      const baseAmount = consumedDays * 150;
      const totalAmount = baseAmount;
      
      const bill = await Bill.create({
        studentId: student._id,
        billingPeriod: lastMonthStr,
        startDate: startOfLastMonth,
        endDate: endOfLastMonth,
        totalDays: totalDaysInLastMonth,
        consumedDays,
        dailyRate: 150,
        baseAmount,
        totalAmount,
        status: student.email === 'student1@serveu.com' ? 'paid' : 'unpaid',
        paymentDetails: student.email === 'student1@serveu.com' ? {
          orderId: 'order_seed_001',
          paymentId: 'pay_seed_001',
          signature: 'sig_seed_001',
          paidAt: new Date(),
        } : {},
      });

      // Generate Invoice PDF for seeded bills
      const populatedBill = await Bill.findById(bill._id).populate('studentId');
      const pdfPath = await generateInvoicePdf(populatedBill);
      bill.invoicePdfUrl = pdfPath;
      await bill.save();
      
      bills.push(bill);
    }
    console.log(`Seeded ${bills.length} Bills for ${lastMonthStr} with PDF invoices generated.`);

    console.log('Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
};

seedDatabase();
