const express = require('express');
const router = express.Router();
const User = require('../models/User');

router.get('/register', (req, res) => {
  res.render('register', {
    title: 'Voter Registration',
    error: null,
    success: null
  });
});

router.post('/register', async (req, res) => {
  try {
    const { fullName, enrollmentNo, email, password } = req.body;

    if (!fullName || !enrollmentNo || !email || !password) {
      return res.render('register', {
        title: 'Voter Registration',
        error: 'All fields are required',
        success: null
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { enrollmentNo }]
    });

    if (existingUser) {
      return res.render('register', {
        title: 'Voter Registration',
        error: 'User already exists with this email or enrollment number',
        success: null
      });
    }

    await User.create({
      fullName,
      enrollmentNo,
      email,
      password
    });

    return res.render('register', {
      title: 'Voter Registration',
      error: null,
      success: 'Registration successful! You can now login.'
    });
  } catch (error) {
    console.error(error);
    res.render('register', {
      title: 'Voter Registration',
      error: 'Server error during registration',
      success: null
    });
  }
});

router.get('/login', (req, res) => {
  res.render('login', {
    title: 'Voter Login',
    error: null
  });
});

router.post('/login', async (req, res) => {
  try {
    const { enrollmentNo, password } = req.body;

    const user = await User.findOne({ enrollmentNo });

    if (!user) {
      return res.render('login', {
        title: 'Voter Login',
        error: 'Invalid enrollment number or password'
      });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.render('login', {
        title: 'Voter Login',
        error: 'Invalid enrollment number or password'
      });
    }

    if (!user.isApproved) {
      return res.render('login', {
        title: 'Voter Login',
        error: 'Your account is not approved yet'
      });
    }

    req.session.user = {
      id: user._id,
      fullName: user.fullName,
      enrollmentNo: user.enrollmentNo,
      email: user.email,
      hasVoted: user.hasVoted
    };

    res.redirect('/voter/dashboard');
  } catch (error) {
    console.error(error);
    res.render('login', {
      title: 'Voter Login',
      error: 'Server error during login'
    });
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

module.exports = router;
