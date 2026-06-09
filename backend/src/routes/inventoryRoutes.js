const express = require('express');
const {
  getInventory,
  addStock,
  adjustInventory,
  getRecipeMapping,
  updateRecipeMapping,
} = require('../controllers/inventoryController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(protect, authorize('staff', 'admin'), getInventory);

router.post('/add', protect, authorize('staff', 'admin'), addStock);
router.post('/adjust', protect, authorize('admin'), adjustInventory);

router.route('/recipes')
  .get(protect, getRecipeMapping)
  .put(protect, authorize('admin'), updateRecipeMapping);

module.exports = router;
