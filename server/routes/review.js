const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getReviewsByCompany,
  addReview,
  toggleLikeReview
} = require('../controllers/reviewController');

// @route   GET /api/reviews/:companyId
// @desc    Get reviews for a company with sorting options
// @access  Public
router.get('/:companyId', getReviewsByCompany);

// @route   POST /api/reviews/:companyId
// @desc    Add a review for a company
// @access  Private (Authenticated users)
router.post('/:companyId', protect, addReview);

// @route   POST /api/reviews/:reviewId/like
// @desc    Like or unlike a review
// @access  Private (Authenticated users)
router.post('/:reviewId/like', protect, toggleLikeReview);

module.exports = router;
