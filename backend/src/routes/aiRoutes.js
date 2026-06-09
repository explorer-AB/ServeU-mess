const express = require('express');
const { getPredictions } = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/predictions', protect, authorize('admin'), getPredictions);

module.exports = router;
