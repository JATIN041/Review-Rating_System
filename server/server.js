const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Ensure uploads directory exists and is served statically
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Route Imports
app.use('/api/users', require('./routes/user'));
app.use('/api/companies', require('./routes/company'));
app.use('/api/reviews', require('./routes/review'));

// Fallback Status Check
app.get('/', (req, res) => {
  res.json({ status: 'API is running successfully...' });
});

// Seed Initial Companies if Empty Helper
const seedDatabase = async () => {
  try {
    const Company = require('./models/Company');
    const User = require('./models/User');
    const Review = require('./models/Review');
    const bcrypt = require('bcryptjs');

    const count = await Company.countDocuments();
    if (count === 0) {
      console.log('Seeding initial company data...');

      const companies = [
        {
          name: 'Graffersid Web and App Development',
          location: '816, Shekhar Central, Manorama Ganj, AB road, New Palasia, Indore (M.P.)',
          city: 'Indore',
          foundedOn: new Date('2016-01-01'),
          description: 'Graffersid is a top web and mobile application development company helping startups grow through premium development solutions.',
          logo: 'https://ui-avatars.com/api/?name=G&background=0F172A&color=fff&size=128&bold=true',
          averageRating: 4.5,
          totalReviews: 2
        },
        {
          name: 'Code Tech Company',
          location: '414, Kanha Appartment, Bhawarkua, Indore (M.P.)',
          city: 'Indore',
          foundedOn: new Date('2016-01-01'),
          description: 'Code Tech Company specializes in customized e-commerce, cloud scaling, and modern product engineering solutions.',
          logo: 'https://ui-avatars.com/api/?name=CT&background=15803D&color=fff&size=128&bold=true',
          averageRating: 4.5,
          totalReviews: 0
        },
        {
          name: 'Innogent Pvt. Ltd.',
          location: '910, Shekhar Central, Manorama Ganj, AB road, New Palasia, Indore (M.P.)',
          city: 'Indore',
          foundedOn: new Date('2016-01-01'),
          description: 'Innogent provides high-end IT consultation, custom enterprise apps, and AI/ML integrations for global businesses.',
          logo: 'https://ui-avatars.com/api/?name=IN&background=EA580C&color=fff&size=128&bold=true',
          averageRating: 4.5,
          totalReviews: 0
        }
      ];

      const createdCompanies = await Company.insertMany(companies);
      console.log('Sample companies seeded!');

      // Create a default seed user to attach reviews
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('password123', salt);
      const seedUser = await User.create({
        fullName: 'Jorgue Watson',
        email: 'jorgue@example.com',
        password: hashedPassword,
        avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Jorgue'
      });
      const seedUser2 = await User.create({
        fullName: 'Jenny kole',
        email: 'jenny@example.com',
        password: hashedPassword,
        avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Jenny'
      });

      // Add seed reviews to Graffersid
      const graffersid = createdCompanies[0];
      await Review.create([
        {
          companyId: graffersid._id,
          userId: seedUser._id,
          reviewerName: seedUser.fullName,
          reviewerAvatar: seedUser.avatar,
          rating: 5,
          subject: 'Excellent development team!',
          reviewText: 'Graffersid is one of the best Company. The developers are highly competent, and communication was smooth throughout the project development lifecycle.',
          likes: 4,
          likedBy: []
        },
        {
          companyId: graffersid._id,
          userId: seedUser2._id,
          reviewerName: seedUser2.fullName,
          reviewerAvatar: seedUser2.avatar,
          rating: 4,
          subject: 'Very structured process',
          reviewText: 'Graffersid one of the best Company dolor sit amet, consectetur adipiscing elit. Congue netus feugiat elit suspendisse commodo. Pellentesque risus suspendisse mattis et massa.',
          likes: 2,
          likedBy: []
        }
      ]);

      console.log('Sample reviews seeded!');
    }
  } catch (err) {
    console.error('Seeding error:', err);
  }
};

// Global Error Handler
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  seedDatabase();
});
