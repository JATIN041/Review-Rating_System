const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect } = require('../middleware/auth');
const {
  getCompanies,
  getUniqueCities,
  getCompanyById,
  createCompany
} = require('../controllers/companyController');

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only images are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// @route   GET /api/companies
// @desc    Get all companies with search, city filter, and sorting
// @access  Public
router.get('/', getCompanies);

// @route   GET /api/companies/cities
// @desc    Get list of unique cities represented in the database (for the city dropdown)
// @access  Public
router.get('/cities', getUniqueCities);

// @route   GET /api/companies/:id
// @desc    Get detailed company profile
// @access  Public
router.get('/:id', getCompanyById);

// @route   POST /api/companies
// @desc    Create a new company profile
// @access  Private (Registered users)
router.post('/', protect, upload.single('logo'), createCompany);

module.exports = router;
