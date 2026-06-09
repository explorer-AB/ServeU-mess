const Inventory = require('../models/Inventory');
const MessSettings = require('../models/MessSettings');

// @desc    Get current inventory items & log levels
// @route   GET /api/inventory
// @access  Private/Staff/Admin
exports.getInventory = async (req, res, next) => {
  try {
    const items = await Inventory.find({}).sort({ name: 1 });
    res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

// @desc    Add stock / Update specific inventory item
// @route   POST /api/inventory/add
// @access  Private/Staff/Admin
exports.addStock = async (req, res, next) => {
  const { name, quantity, unit, minThreshold, reason } = req.body;

  try {
    if (!name || quantity === undefined) {
      return res.status(400).json({ success: false, message: 'Please provide name and quantity' });
    }

    // Find or create
    let item = await Inventory.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });

    if (item) {
      item.quantity += Number(quantity);
      if (minThreshold !== undefined) item.minThreshold = minThreshold;
      if (unit) item.unit = unit;

      item.logs.push({
        action: 'add',
        amount: Number(quantity),
        reason: reason || 'Manual stock update',
        date: new Date(),
        updatedBy: req.user._id,
      });

      await item.save();
    } else {
      item = await Inventory.create({
        name,
        quantity: Number(quantity),
        unit: unit || 'grams',
        minThreshold: minThreshold || 5000,
        logs: [
          {
            action: 'add',
            amount: Number(quantity),
            reason: reason || 'Initial stock entry',
            date: new Date(),
            updatedBy: req.user._id,
          },
        ],
      });
    }

    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

// @desc    Adjust inventory manually (subtract or override)
// @route   POST /api/inventory/adjust
// @access  Private/Admin
exports.adjustInventory = async (req, res, next) => {
  const { id, quantity, reason } = req.body; // quantity can be positive or negative

  try {
    const item = await Inventory.findById(id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found' });
    }

    item.quantity = Math.max(0, item.quantity + Number(quantity));
    item.logs.push({
      action: 'adjust',
      amount: Number(quantity),
      reason: reason || 'Manual adjustment',
      date: new Date(),
      updatedBy: req.user._id,
    });

    await item.save();
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Recipe mapping configuration
// @route   GET /api/inventory/recipes
// @access  Private
exports.getRecipeMapping = async (req, res, next) => {
  try {
    const settings = await MessSettings.findOne();
    if (!settings) {
      return res.status(404).json({ success: false, message: 'Mess configurations not found' });
    }
    res.status(200).json({ success: true, data: settings.recipeMapping });
  } catch (error) {
    next(error);
  }
};

// @desc    Update Recipe mapping configuration
// @route   PUT /api/inventory/recipes
// @access  Private/Admin
exports.updateRecipeMapping = async (req, res, next) => {
  const { breakfast, lunch, dinner } = req.body;

  try {
    let settings = await MessSettings.findOne();
    if (!settings) {
      return res.status(404).json({ success: false, message: 'Mess configurations not found' });
    }

    if (breakfast) settings.recipeMapping.breakfast = breakfast;
    if (lunch) settings.recipeMapping.lunch = lunch;
    if (dinner) settings.recipeMapping.dinner = dinner;

    await settings.save();
    res.status(200).json({ success: true, data: settings.recipeMapping });
  } catch (error) {
    next(error);
  }
};
