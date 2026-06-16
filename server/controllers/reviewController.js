const Review = require('../models/Review');
const Company = require('../models/Company');
const User = require('../models/User');

// @desc    Get reviews for a company with sorting options
// @route   GET /api/reviews/:companyId
// @access  Public
const getReviewsByCompany = async (req, res) => {
  try {
    const { sort } = req.query;
    let queryBuilder = Review.find({ companyId: req.params.companyId });

    if (sort) {
      if (sort === 'Relevance') {
        queryBuilder = queryBuilder.sort({ likes: -1, createdAt: -1 });
      } else if (sort === 'Rating') {
        queryBuilder = queryBuilder.sort({ rating: -1, createdAt: -1 });
      } else if (sort === 'Date') {
        queryBuilder = queryBuilder.sort({ createdAt: -1 });
      }
    } else {
      queryBuilder = queryBuilder.sort({ createdAt: -1 }); // default to newest first
    }

    const reviews = await queryBuilder;
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a review for a company
// @route   POST /api/reviews/:companyId
// @access  Private (Authenticated users)
const addReview = async (req, res) => {
  try {
    const { rating, subject, reviewText, reviewerName } = req.body;
    const companyId = req.params.companyId;

    if (!rating || !subject || !reviewText) {
      return res.status(400).json({ message: 'Please provide rating, subject, and review text' });
    }

    // Verify company exists
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Get the reviewer's details
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if user has already reviewed this company
    const alreadyReviewed = await Review.findOne({ companyId, userId: req.user.id });
    if (alreadyReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this company' });
    }

    // Create review
    const review = new Review({
      companyId,
      userId: req.user.id,
      reviewerName: reviewerName || user.fullName,
      reviewerAvatar: user.avatar,
      rating: Number(rating),
      subject,
      reviewText
    });

    const savedReview = await review.save();

    // Recalculate average rating & total reviews for the company
    const reviews = await Review.find({ companyId });
    const totalReviews = reviews.length;
    const averageRating = Number((reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(1));

    await Company.findByIdAndUpdate(companyId, {
      totalReviews,
      averageRating
    });

    res.status(201).json(savedReview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Like or unlike a review
// @route   POST /api/reviews/:reviewId/like
// @access  Private (Authenticated users)
const toggleLikeReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const userId = req.user.id;
    const isLiked = review.likedBy.includes(userId);

    if (isLiked) {
      // Unlike review
      review.likedBy = review.likedBy.filter(id => id.toString() !== userId.toString());
      review.likes = Math.max(0, review.likes - 1);
    } else {
      // Like review
      review.likedBy.push(userId);
      review.likes = review.likes + 1;
    }

    await review.save();
    res.json({ likes: review.likes, likedBy: review.likedBy });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getReviewsByCompany,
  addReview,
  toggleLikeReview
};
