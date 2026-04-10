const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Candidate name is required'],
      trim: true
    },
    party: {
      type: String,
      required: [true, 'Party name is required'],
      trim: true
    },
    symbol: {
      type: String,
      default: '🗳️'
    },
    manifesto: {
      type: String,
      default: ''
    },
    votesCount: {
      type: Number,
      default: 0
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Candidate', candidateSchema);
