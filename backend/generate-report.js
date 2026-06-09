const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Colors
const PRIMARY_COLOR = '#059669'; // Emerald
const SECONDARY_COLOR = '#1e293b'; // Dark Slate
const MUTED_COLOR = '#64748b'; // Muted Gray
const LIGHT_BG = '#f8fafc'; // Light Slate

const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 50, bottom: 50, left: 50, right: 50 },
  bufferPages: true
});

const outputPath = path.join(__dirname, '..', 'ServeU_Project_Documentation.pdf');
const stream = fs.createWriteStream(outputPath);
doc.pipe(stream);

// Register page number helper
let pageNumber = 1;
doc.on('pageAdded', () => {
  pageNumber++;
});

// Helper: Header & Footer
const drawHeaderFooter = () => {
  const pages = doc.bufferedPageRange();
  for (let i = 0; i < pages.count; i++) {
    doc.switchToPage(i);
    
    // Skip cover page
    if (i === 0) continue;

    // Header
    doc.fontSize(8)
      .fillColor(MUTED_COLOR)
      .text('ServeU - Complete Project Documentation', 50, 25)
      .text('SYSTEM ARCHITECTURE & MANUAL', 400, 25, { align: 'right' });
    
    doc.moveTo(50, 37)
      .lineTo(545, 37)
      .strokeColor('#cbd5e1')
      .lineWidth(0.5)
      .stroke();

    // Footer
    doc.moveTo(50, 797 - 37)
      .lineTo(545, 797 - 37)
      .strokeColor('#cbd5e1')
      .lineWidth(0.5)
      .stroke();

    doc.fontSize(8)
      .fillColor(MUTED_COLOR)
      .text(`Page ${i + 1} of ${pages.count}`, 50, 797 - 28)
      .text('Confidential - ServeU Mess Management System', 300, 797 - 28, { align: 'right' });
  }
};

// ==========================================
// 1. COVER PAGE
// ==========================================
doc.rect(0, 0, 595, 842).fill('#0b0f19'); // Dark Background for cover

// Decorative abstract shapes
doc.circle(500, 100, 150).fillColor('#047857').fillOpacity(0.15);
doc.circle(100, 750, 120).fillColor('#065f46').fillOpacity(0.15);

// Title text
doc.fillColor('#ffffff')
  .fontSize(36)
  .font('Helvetica-Bold')
  .text('ServeU', 50, 280, { lineGap: 10 });

doc.fontSize(18)
  .fillColor('#34d399') // Light Emerald
  .font('Helvetica')
  .text('SaaS Mess Management & AI Analytics System', 50, 330);

doc.moveTo(50, 365)
  .lineTo(350, 365)
  .strokeColor('#059669')
  .lineWidth(3)
  .stroke();

// Description
doc.fontSize(11)
  .fillColor('#94a3b8')
  .font('Helvetica')
  .text('A comprehensive technical manual of the production database schemas, REST APIs, machine learning forecasters, payment systems, and camera QR attendance scanners implemented in the ServeU platform.', 50, 390, { width: 450, lineGap: 6 });

// Metadata
doc.fontSize(9)
  .fillColor('#64748b')
  .text('AUTHOR: Antigravity AI Pair Programmer', 50, 680)
  .text('TARGET WORKSPACE: C:\\Users\\ABHINAV\\.gemini\\antigravity\\scratch\\smartmess-ai', 50, 695)
  .text('DATE GENERATED: June 4, 2026', 50, 710)
  .text('VERSION: 1.0.0 (Production Release)', 50, 725);

doc.addPage();

// Restore default colors
doc.fillColor(SECONDARY_COLOR);

// ==========================================
// 2. EXECUTIVE SUMMARY
// ==========================================
doc.fontSize(18).fillColor(PRIMARY_COLOR).font('Helvetica-Bold').text('1. Executive Summary', 50, 50);
doc.moveDown(1);

doc.fontSize(10).fillColor(SECONDARY_COLOR).font('Helvetica').text(
  'ServeU is an advanced, production-ready SaaS application designed to digitize and automate commercial hostel mess management. It addresses core operational pain points such as manual paper attendance tracking, inventory scale mismatch, billing errors, and raw material food waste. By integrating a responsive dark/light mode React dashboard, a robust Express.js API, a dedicated FastAPI prediction service, and real-time QR code attendance loggers, ServeU provides end-to-end administration for students, mess wardens (staff), and executive administrators.',
  { lineGap: 4 }
);
doc.moveDown(1.5);

doc.fontSize(12).fillColor(SECONDARY_COLOR).font('Helvetica-Bold').text('Core Platform Capabilities:');
doc.moveDown(0.5);

const features = [
  'Dynamic QR Code ID Generation for students based on secure database keys.',
  'Integrated camera scanner with double-scan rates-throttling and instant web audio cues.',
  'Automated inventory depletion based on marked meal attendance and specific ingredient weights.',
  'Machine learning-powered daily check-in forecasts and raw ingredient quantity estimation.',
  'Leave registry workflow that automatically excludes overlapping approved dates from student billing.',
  'Razorpay checkout gateways with cryptographic verification for invoices paying.',
  'Complaints boards support with Cloudinary storage attachments and ratings feedback loops.'
];

features.forEach(f => {
  doc.fontSize(9).fillColor(SECONDARY_COLOR).font('Helvetica').text(`\u2022  ${f}`, { indent: 15, lineGap: 3 });
});
doc.moveDown(2.5);

// ==========================================
// 3. ARCHITECTURE & TECH STACK
// ==========================================
doc.fontSize(18).fillColor(PRIMARY_COLOR).font('Helvetica-Bold').text('2. System Architecture & Tech Stack');
doc.moveDown(1);

doc.fontSize(10).fillColor(SECONDARY_COLOR).font('Helvetica').text(
  'The system is designed with a decoupled microservice architecture ensuring maximum security, high throughput, and independent scalability of CPU-intensive forecasting tasks.',
  { lineGap: 4 }
);
doc.moveDown(1.5);

// Draw architecture boxes
const drawBox = (x, y, w, h, title, subtitle, items) => {
  doc.rect(x, y, w, h).fillColor(LIGHT_BG).fill();
  doc.rect(x, y, w, h).strokeColor('#e2e8f0').lineWidth(1).stroke();
  doc.fontSize(10).fillColor(PRIMARY_COLOR).font('Helvetica-Bold').text(title, x + 10, y + 10);
  doc.fontSize(8).fillColor(MUTED_COLOR).font('Helvetica').text(subtitle, x + 10, y + 23);
  
  let iy = y + 38;
  items.forEach(item => {
    doc.fontSize(7.5).fillColor(SECONDARY_COLOR).font('Helvetica').text(`- ${item}`, x + 10, iy);
    iy += 11;
  });
};

drawBox(50, 200, 150, 110, 'Client Layer', 'React SPA (Vite)', ['Tailwind CSS v4 & Lucide', 'Html5Qrcode Camera Scanner', 'Recharts Charts Engine', 'Axios Interceptors / Contexts']);
drawBox(220, 200, 150, 110, 'Backend API Gateway', 'Node.js / Express', ['JWT Security & RBAC Guards', 'Razorpay Payments Engine', 'PDFKit Invoices Renderer', 'Mongoose DB ODM']);
drawBox(390, 200, 150, 110, 'AI Forecaster', 'FastAPI Microservice', ['Scikit-Learn ML Models', 'Check-ins Linear Regression', 'Ingredient Scaling Engine', 'REST Prediction API']);

doc.moveDown(10);
doc.addPage();

// ==========================================
// 4. DATABASE SCHEMAS (MONGODB)
// ==========================================
doc.fontSize(18).fillColor(PRIMARY_COLOR).font('Helvetica-Bold').text('3. Database Schemas');
doc.moveDown(0.8);

doc.fontSize(10).fillColor(SECONDARY_COLOR).font('Helvetica').text(
  'All collection models are configured inside MongoDB Atlas with Mongoose schemas:',
  { lineGap: 4 }
);
doc.moveDown(1);

const schemas = [
  {
    name: 'User Schema',
    fields: [
      'email (String, Unique, Required)',
      'password (String, Hashed with bcrypt)',
      'role (String, Enum: [student, staff, admin])',
      'name (String, Required)',
      'status (String, Enum: [active, inactive])',
      'studentDetails: { rollNo, roomNo, block }'
    ]
  },
  {
    name: 'Attendance Schema',
    fields: [
      'studentId (Ref User, Required)',
      'date (Date, Required)',
      'dateString (String, Format: YYYY-MM-DD, Index)',
      'meals: { breakfast (Boolean), lunch (Boolean), dinner (Boolean) }',
      'markedBy (Ref User)'
    ]
  },
  {
    name: 'Inventory Schema',
    fields: [
      'name (String, Unique, Required)',
      'quantity (Number, Grams/Units)',
      'unit (String, Enum: [grams, units])',
      'minThreshold (Number, Low Stock Warnings)',
      'logs: [{ action (consume/add/restore), amount, reason, date, updatedBy }]'
    ]
  },
  {
    name: 'LeaveRequest Schema',
    fields: [
      'studentId (Ref User, Required)',
      'startDate (Date, Required)',
      'endDate (Date, Required)',
      'reason (String, Required)',
      'status (String, Enum: [pending, approved, rejected])',
      'approvedBy (Ref User)'
    ]
  },
  {
    name: 'MessSettings Schema',
    fields: [
      'dailyRate (Number, Fee calculation)',
      'lateFeePercentage (Number)',
      'recipeMapping: { breakfast/lunch/dinner: [{ ingredientName, amountGrams }] }'
    ]
  },
  {
    name: 'Bill Schema',
    fields: [
      'studentId (Ref User, Required)',
      'billingPeriod (String, e.g. "May 2026")',
      'totalDays (Number)',
      'consumedDays (Number, calculated subtracting approved leaves)',
      'totalAmount (Number)',
      'status (String, Enum: [unpaid, paid])',
      'pdfPath (String, Path to generated invoice)'
    ]
  }
];

schemas.forEach(s => {
  doc.fontSize(11).fillColor(SECONDARY_COLOR).font('Helvetica-Bold').text(s.name);
  doc.moveDown(0.2);
  s.fields.forEach(f => {
    doc.fontSize(8.5).fillColor(MUTED_COLOR).font('Helvetica').text(`  \u2022  ${f}`, { lineGap: 2 });
  });
  doc.moveDown(0.8);
});

doc.addPage();

// ==========================================
// 5. BACKEND API ROUTE REGISTRY
// ==========================================
doc.fontSize(18).fillColor(PRIMARY_COLOR).font('Helvetica-Bold').text('4. Backend API Route Registry');
doc.moveDown(0.8);

doc.fontSize(10).fillColor(SECONDARY_COLOR).font('Helvetica').text(
  'The REST API gateway enforces Role-Based Access Control (RBAC) across all endpoints:',
  { lineGap: 4 }
);
doc.moveDown(1.2);

const routes = [
  { method: 'POST', path: '/api/auth/login', access: 'Public', desc: 'Authenticates credentials and returns JWT.' },
  { method: 'POST', path: '/api/auth/register-student', access: 'Admin Only', desc: 'Registers student profiles with hashed defaults.' },
  { method: 'GET', path: '/api/student/dashboard', access: 'Student Only', desc: 'Aggregates dashboard stats, notifications, and menu.' },
  { method: 'POST', path: '/api/attendance/mark', access: 'Staff/Admin', desc: 'Manually logs/overrides meal attendance. Depletes stock.' },
  { method: 'POST', path: '/api/attendance/scan-qr', access: 'Staff/Admin', desc: 'Registers QR check-in based on timing slot & leaves.' },
  { method: 'GET', path: '/api/attendance/date/:date', access: 'Staff/Admin', desc: 'Retrieves all logs for a date to show in grid.' },
  { method: 'POST', path: '/api/leaves', access: 'Student Only', desc: 'Submits a leave request with overlapping validation checks.' },
  { method: 'PATCH', path: '/api/leaves/:id/status', access: 'Admin Only', desc: 'Approves/rejects leaves to recalculate future billing.' },
  { method: 'GET', path: '/api/inventory', access: 'Staff/Admin', desc: 'Lists pantry ingredients and low-stock indicators.' },
  { method: 'POST', path: '/api/billing/generate-monthly', access: 'Admin Only', desc: 'Generates billing calculations subtracting leave days.' },
  { method: 'POST', path: '/api/billing/pay', access: 'Student Only', desc: 'Creates Razorpay order signatures.' }
];

// Draw Table Header
doc.rect(50, 120, 495, 20).fillColor(SECONDARY_COLOR).fill();
doc.fontSize(8.5).fillColor('#ffffff').font('Helvetica-Bold')
  .text('METHOD', 60, 126)
  .text('ROUTE PATH', 120, 126)
  .text('MIN ACCESS', 280, 126)
  .text('DESCRIPTION', 360, 126);

let ry = 145;
routes.forEach(r => {
  doc.fontSize(8).font('Helvetica-Bold')
    .fillColor(r.method === 'POST' ? '#3b82f6' : r.method === 'GET' ? '#10b981' : '#f59e0b')
    .text(r.method, 60, ry);
    
  doc.font('Helvetica-Bold').fillColor(SECONDARY_COLOR).text(r.path, 120, ry);
  doc.font('Helvetica').fillColor(MUTED_COLOR).text(r.access, 280, ry);
  doc.font('Helvetica').fillColor(SECONDARY_COLOR).text(r.desc, 360, ry, { width: 180 });
  
  doc.moveTo(50, ry + 18)
    .lineTo(545, ry + 18)
    .strokeColor('#e2e8f0')
    .lineWidth(0.5)
    .stroke();
    
  ry += 24;
});

doc.moveDown(1);
doc.addPage();

// ==========================================
// 6. AI FORECASTING & panty hooks
// ==========================================
doc.fontSize(18).fillColor(PRIMARY_COLOR).font('Helvetica-Bold').text('5. AI Forecaster & Inventory Hooks');
doc.moveDown(0.8);

doc.fontSize(10).fillColor(SECONDARY_COLOR).font('Helvetica').text(
  'A dedicated FastAPI Python service operates side-by-side with the database collection queries:',
  { lineGap: 4 }
);
doc.moveDown(1.5);

doc.fontSize(12).fillColor(SECONDARY_COLOR).font('Helvetica-Bold').text('FastAPI Prediction Microservice:');
doc.fontSize(9.5).fillColor(SECONDARY_COLOR).font('Helvetica').text(
  'The endpoint POST /predict fits a Scikit-Learn linear regression model on past historical attendance logging data. It factors in seasonal trends, days of the week, and active approved leave exclusions to forecast the next day\'s meal attendance count. Using this prediction, the model multiplies ingredient weights (defined in recipe settings mapping) to calculate the exact Kg of raw materials needed for tomorrow (e.g. Rice, Dal, Veggies), helping cook staff prevent inventory waste.',
  { lineGap: 4 }
);
doc.moveDown(1.5);

doc.fontSize(12).fillColor(SECONDARY_COLOR).font('Helvetica-Bold').text('Automated Pantry Depletion Hooks:');
doc.fontSize(9.5).fillColor(SECONDARY_COLOR).font('Helvetica').text(
  'Whenever a student is checked in—either manually or via the camera QR scan—the backend initiates processMealAttendanceInventory. This helper function queries the MessSettings collection to extract the ingredient recipe mapping of the corresponding meal session (breakfast, lunch, or dinner). It computes the required ingredients scale (grams * student count) and subtracts it from the Inventory collection, appending audit logs. If an attendance check is reversed, the ingredients scale is restored.',
  { lineGap: 4 }
);
doc.moveDown(2.5);

// ==========================================
// 7. QR CODE ATTENDANCE IMPLEMENTATION
// ==========================================
doc.fontSize(18).fillColor(PRIMARY_COLOR).font('Helvetica-Bold').text('6. QR Code Attendance Scan Logs');
doc.moveDown(0.8);

doc.fontSize(9.5).fillColor(SECONDARY_COLOR).font('Helvetica').text(
  'We integrated a complete, automated QR Code Attendance module that coordinates client camera feeds, backend verification policies, and audio responses:',
  { lineGap: 4 }
);
doc.moveDown(1.5);

const steps = [
  { t: '1. QR Identification Key', d: 'Students can retrieve their QR code inside the Student Dashboard. The code matches their unique database User ObjectId.' },
  { t: '2. Camera Scanning Interface', d: 'Staff panels toggle an interactive camera scanner using html5-qrcode. The video feed detects codes instantly.' },
  { t: '3. Backend Meal Slot Lock', d: 'When scanned, the backend maps current server hours to slots: Breakfast (5-11 AM), Lunch (11 AM-4 PM), Dinner (4-11 PM). If outside these ranges, scanning is rejected, directing the user to use manual overrides.' },
  { t: '4. Active Leaves Checks', d: 'The backend checks the LeaveRequest collection. If the student has an approved leave today, a warning message is logged and returned.' },
  { t: '5. Scans Throttle Cooldown', d: 'To prevent rapid duplicate requests or double-scanning, a useRef rate-limiter throttles consecutive scans of the same ID to once every 4 seconds.' },
  { t: '6. Audio Signal Cues', d: 'Web Audio API triggers a high-pitched success beep (800Hz sine wave) on successful logs, and a low buzz (220Hz sawtooth wave) on failures, giving staff hands-free operations.' }
];

steps.forEach(s => {
  doc.fontSize(10).fillColor(SECONDARY_COLOR).font('Helvetica-Bold').text(s.t);
  doc.fontSize(8.5).fillColor(MUTED_COLOR).font('Helvetica').text(s.d, { lineGap: 2 });
  doc.moveDown(0.5);
});

// Finalize Document Layout
doc.bufferedPageRange();
drawHeaderFooter();

doc.end();

stream.on('finish', () => {
  console.log('PDF documentation report generated successfully.');
});
