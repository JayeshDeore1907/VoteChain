const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema(
  {
    voter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Candidate',
      required: true
    },
    voterHash: {
      type: String,
      required: true
    },
    blockIndex: {
      type: Number,
      required: true
    },
    blockHash: {
      type: String,
      required: true
    },
    previousHash: {
      type: String,
      required: true
    },
    timestamp: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Vote', voteSchema);
