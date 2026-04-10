const express = require('express');
const crypto = require('crypto');

const router = express.Router();

const User = require('../models/User');
const Candidate = require('../models/Candidate');
const Vote = require('../models/Vote');
const voteChain = require('../utils/blockchainInstance');

const { requireUserAuth } = require('../middleware/authMiddleware');

router.get('/dashboard', requireUserAuth, async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    const candidates = await Candidate.find({ isActive: true });

    res.render('dashboard', {
      title: 'Voter Dashboard',
      user,
      candidates,
      error: null,
      success: null
    });
  } catch (error) {
    console.error(error);
    res.render('dashboard', {
      title: 'Voter Dashboard',
      user: req.session.user,
      candidates: [],
      error: 'Unable to load dashboard',
      success: null
    });
  }
});

router.get('/vote', requireUserAuth, async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    const candidates = await Candidate.find({ isActive: true });

    if (user.hasVoted) {
      return res.render('vote', {
        title: 'Cast Vote',
        user,
        candidates: [],
        error: 'You have already cast your vote',
        success: null
      });
    }

    res.render('vote', {
      title: 'Cast Vote',
      user,
      candidates,
      error: null,
      success: null
    });
  } catch (error) {
    console.error(error);
    res.render('vote', {
      title: 'Cast Vote',
      user: req.session.user,
      candidates: [],
      error: 'Unable to load voting page',
      success: null
    });
  }
});

router.post('/vote', requireUserAuth, async (req, res) => {
  try {
    const { candidateId } = req.body;

    const user = await User.findById(req.session.user.id);
    const candidates = await Candidate.find({ isActive: true });

    if (!candidateId) {
      return res.render('vote', {
        title: 'Cast Vote',
        user,
        candidates,
        error: 'Please select a candidate',
        success: null
      });
    }

    if (user.hasVoted) {
      return res.render('vote', {
        title: 'Cast Vote',
        user,
        candidates: [],
        error: 'You have already voted',
        success: null
      });
    }

    const candidate = await Candidate.findById(candidateId);

    if (!candidate) {
      return res.render('vote', {
        title: 'Cast Vote',
        user,
        candidates,
        error: 'Selected candidate not found',
        success: null
      });
    }

    const existingVote = await Vote.findOne({ voter: user._id });

    if (existingVote) {
      user.hasVoted = true;
      await user.save();
      req.session.user.hasVoted = true;

      return res.render('vote', {
        title: 'Cast Vote',
        user,
        candidates: [],
        error: 'You have already voted (verified from blockchain records)',
        success: null
      });
    }

    const voterHash = crypto
      .createHash('sha256')
      .update(user.enrollmentNo + user.email + user._id.toString())
      .digest('hex');

    const newBlock = voteChain.addBlock({
      voterHash,
      candidateId: candidate._id.toString(),
      candidateName: candidate.name
    });

    const savedVote = await Vote.create({
      voter: user._id,
      candidate: candidate._id,
      voterHash,
      blockIndex: newBlock.index,
      blockHash: newBlock.hash,
      previousHash: newBlock.previousHash,
      timestamp: newBlock.timestamp
    });

    user.hasVoted = true;
    await user.save();

    candidate.votesCount += 1;
    await candidate.save();

    req.session.user.hasVoted = true;

    res.redirect(`/voter/receipt/${savedVote._id}`);
  } catch (error) {
    console.error(error);

    let user = req.session.user;
    let candidates = [];

    try {
      user = await User.findById(req.session.user.id);
      candidates = await Candidate.find({ isActive: true });
    } catch (innerError) {
      console.error('Fallback load error:', innerError);
    }

    res.render('vote', {
      title: 'Cast Vote',
      user,
      candidates,
      error: 'Failed to cast vote. Please try again.',
      success: null
    });
  }
});

router.get('/receipt/:id', requireUserAuth, async (req, res) => {
  try {
    const vote = await Vote.findById(req.params.id).populate('candidate');

    if (!vote) {
      return res.redirect('/voter/dashboard');
    }

    if (vote.voter.toString() !== req.session.user.id) {
      return res.redirect('/voter/dashboard');
    }

    res.render('receipt', {
      title: 'Vote Receipt',
      vote
    });
  } catch (error) {
    console.error(error);
    res.redirect('/voter/dashboard');
  }
});

router.get('/result', requireUserAuth, async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ votesCount: -1 });

    res.render('result', {
      title: 'Election Results',
      candidates
    });
  } catch (error) {
    console.error(error);
    res.render('result', {
      title: 'Election Results',
      candidates: []
    });
  }
});

module.exports = router;
