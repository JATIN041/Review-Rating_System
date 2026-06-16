const Company = require('../models/Company');

// @desc    Get all companies with search, city filter, and sorting
// @route   GET /api/companies
// @access  Public
const getCompanies = async (req, res) => {
  try {
    const { search, city, sort } = req.query;
    let query = {};

    // 1. Search filter (by name)
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    // 2. City filter
    if (city && city !== 'All' && city !== '') {
      // Allow matching substrings (e.g. "Indore" inside "Indore, MP")
      query.city = { $regex: city, $options: 'i' };
    }

    let queryBuilder = Company.find(query);

    // 3. Sorting
    if (sort) {
      if (sort === 'Name') {
        queryBuilder = queryBuilder.sort({ name: 1 });
      } else if (sort === 'Rating') {
        queryBuilder = queryBuilder.sort({ averageRating: -1 });
      } else if (sort === 'Newest') {
        queryBuilder = queryBuilder.sort({ createdAt: -1 });
      } else if (sort === 'Founded') {
        queryBuilder = queryBuilder.sort({ foundedOn: -1 });
      }
    } else {
      // default sort by name
      queryBuilder = queryBuilder.sort({ name: 1 });
    }

    const companies = await queryBuilder;
    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get list of unique cities represented in the database (for the city dropdown)
// @route   GET /api/companies/cities
// @access  Public
const getUniqueCities = async (req, res) => {
  try {
    const cities = await Company.distinct('city');
    res.json(cities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get detailed company profile
// @route   GET /api/companies/:id
// @access  Public
const getCompanyById = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    res.json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new company profile
// @route   POST /api/companies
// @access  Private (Registered users)
const createCompany = async (req, res) => {
  try {
    const { name, location, city, foundedOn, description } = req.body;

    if (!name || !location || !city || !foundedOn) {
      return res.status(400).json({ message: 'Please provide name, location, city, and foundedOn date' });
    }

    let logoPath = '';
    if (req.file) {
      logoPath = `/uploads/${req.file.filename}`;
    } else {
      // Default logo generator (uses initial letters on a colorful background)
      const initials = name.substring(0, 2).toUpperCase();
      logoPath = `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=random&color=fff&size=128`;
    }

    const company = new Company({
      name,
      location,
      city,
      foundedOn,
      description: description || undefined,
      logo: logoPath
    });

    const savedCompany = await company.save();
    res.status(201).json(savedCompany);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCompanies,
  getUniqueCities,
  getCompanyById,
  createCompany
};
