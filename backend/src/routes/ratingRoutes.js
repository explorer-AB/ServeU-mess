const express = require('express');
const { submitRating, getAverageRatings } = require('../controllers/ratingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('student'), submitRating);
router.get('/average', protect, getAverageRatings);

module.exports = router;
