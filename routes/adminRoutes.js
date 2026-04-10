const express = require('express');
const router = express.Router();

const Candidate = require('../models/Candidate');
const Vote = require('../models/Vote');
const User = require('../models/User');
const voteChain = require('../utils/blockchainInstance');

const { requireAdminAuth } = require('../middleware/authMiddleware');

router.get('/login', (req, res) => {
  res.render('admin-login', {
    title: 'Admin Login',
    error: null
  });
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      email === process.env.ADMIN_EMAIL &&
      password === process.env.ADMIN_PASSWORD
    ) {
      req.session.admin = {
        email
      };

      return res.redirect('/admin/dashboard');
    }

    res.render('admin-login', {
      title: 'Admin Login',
      error: 'Invalid admin credentials'
    });
  } catch (error) {
    console.error(error);
    res.render('admin-login', {
      title: 'Admin Login',
      error: 'Server error during admin login'
    });
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

router.get('/dashboard', requireAdminAuth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalVotes = await Vote.countDocuments();
    const totalCandidates = await Candidate.countDocuments();
    const chainStatus = voteChain.isChainValid();

    const recentVotes = await Vote.find()
      .populate('candidate')
      .populate('voter')
      .sort({ createdAt: -1 })
      .limit(5);

    res.render('admin-dashboard', {
      title: 'Admin Dashboard',
      stats: {
        totalUsers,
        totalVotes,
        totalCandidates
      },
      recentVotes,
      chainStatus,
      error: null,
      success: null
    });
  } catch (error) {
    console.error(error);
    res.render('admin-dashboard', {
      title: 'Admin Dashboard',
      stats: {
        totalUsers: 0,
        totalVotes: 0,
        totalCandidates: 0
      },
      recentVotes: [],
      chainStatus: {
        valid: false,
        message: 'Unable to verify blockchain'
      },
      error: 'Failed to load admin dashboard',
      success: null
    });
  }
});

router.get('/candidates', requireAdminAuth, async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ createdAt: -1 });

    res.render('candidates', {
      title: 'Manage Candidates',
      candidates,
      error: null,
      success: null
    });
  } catch (error) {
    console.error(error);
    res.render('candidates', {
      title: 'Manage Candidates',
      candidates: [],
      error: 'Unable to load candidates',
      success: null
    });
  }
});

router.post('/candidates/add', requireAdminAuth, async (req, res) => {
  try {
    const { name, party, symbol, manifesto } = req.body;

    if (!name || !party) {
      const candidates = await Candidate.find().sort({ createdAt: -1 });

      return res.render('candidates', {
        title: 'Manage Candidates',
        candidates,
        error: 'Candidate name and party are required',
        success: null
      });
    }

    await Candidate.create({
      name,
      party,
      symbol: symbol || '🗳️',
      manifesto: manifesto || ''
    });

    const candidates = await Candidate.find().sort({ createdAt: -1 });

    res.render('candidates', {
      title: 'Manage Candidates',
      candidates,
      error: null,
      success: 'Candidate added successfully'
    });
  } catch (error) {
    console.error(error);

    const candidates = await Candidate.find().sort({ createdAt: -1 });

    res.render('candidates', {
      title: 'Manage Candidates',
      candidates,
      error: 'Failed to add candidate',
      success: null
    });
  }
});

router.get('/candidates/toggle/:id', requireAdminAuth, async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);

    if (candidate) {
      candidate.isActive = !candidate.isActive;
      await candidate.save();
    }

    res.redirect('/admin/candidates');
  } catch (error) {
    console.error(error);
    res.redirect('/admin/candidates');
  }
});

router.get('/results', requireAdminAuth, async (req, res) => {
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

router.get('/blockchain', requireAdminAuth, async (req, res) => {
  try {
    const chain = voteChain.getChain();
    const chainStatus = voteChain.isChainValid();

    res.render('blockchain', {
      title: 'Blockchain Ledger',
      chain,
      chainStatus
    });
  } catch (error) {
    console.error(error);
    res.render('blockchain', {
      title: 'Blockchain Ledger',
      chain: [],
      chainStatus: {
        valid: false,
        message: 'Unable to load blockchain'
      }
    });
  }
});

router.get('/rebuild-chain', requireAdminAuth, async (req, res) => {
  try {
    const { Blockchain } = require('../models/Blockchain');
    const freshChain = new Blockchain();

    const votes = await Vote.find()
      .populate('candidate')
      .sort({ createdAt: 1 });

    for (const vote of votes) {
      freshChain.addBlock({
        voterHash: vote.voterHash,
        candidateId: vote.candidate._id.toString(),
        candidateName: vote.candidate.name
      });
    }

    voteChain.chain = freshChain.chain;

    res.redirect('/admin/blockchain');
  } catch (error) {
    console.error(error);
    res.redirect('/admin/dashboard');
  }
});

module.exports = router;
