const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Candidate = require('./models/Candidate');

dotenv.config();
connectDB();

const seedCandidates = async () => {
  try {
    await Candidate.deleteMany();

    const candidates = [
      {
        name: 'Aarav Sharma',
        party: 'Progressive Student Union',
        symbol: '🌟',
        manifesto: 'Digital transformation, student innovation, and transparent governance.'
      },
      {
        name: 'Priya Mehta',
        party: 'Unity Front',
        symbol: '🤝',
        manifesto: 'Inclusive student welfare, better campus support, and academic reforms.'
      },
      {
        name: 'Rohan Patel',
        party: 'Future Vision Party',
        symbol: '🚀',
        manifesto: 'Technology-driven campus development and stronger placement initiatives.'
      }
    ];

    await Candidate.insertMany(candidates);

    console.log('✅ Sample candidates seeded successfully!');
    process.exit();
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seedCandidates();
