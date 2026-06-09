const express = require('express');
const {
  getDashboardKPIs,
  getDashboardCharts,
  getStudents,
  updateStudent,
  toggleStudentStatus,
  getStaff,
  updateStaff,
  removeStaff,
  getMenu,
  updateMenu,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/dashboard-kpis', protect, authorize('admin'), getDashboardKPIs);
router.get('/dashboard-charts', protect, authorize('admin'), getDashboardCharts);

router.route('/students')
  .get(protect, authorize('admin'), getStudents);

router.route('/students/:id')
  .put(protect, authorize('admin'), updateStudent);

router.patch('/students/:id/status', protect, authorize('admin'), toggleStudentStatus);

router.route('/staff')
  .get(protect, authorize('admin'), getStaff);

router.route('/staff/:id')
  .put(protect, authorize('admin'), updateStaff)
  .delete(protect, authorize('admin'), removeStaff);

router.route('/menu')
  .get(protect, getMenu);

router.route('/menu/:day')
  .put(protect, authorize('admin'), updateMenu);

module.exports = router;
