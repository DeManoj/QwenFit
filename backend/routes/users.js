const express = require('express');
const { body, validationResult } = require('express-validator');
const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes below this middleware require authentication
router.use(protect);

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin only)
router.get('/', authorize('premium'), asyncHandler(async (req, res, next) => {
  const users = await User.find();
  
  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
}));

// @desc    Get current user
// @route   GET /api/users/me
// @access  Private
router.get('/me', asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  
  res.status(200).json({
    success: true,
    data: user
  });
}));

// @desc    Update user details
// @route   PUT /api/users/me
// @access  Private
router.put('/me', [
  body('name', 'Please add a name').notEmpty(),
  body('email', 'Please include a valid email').isEmail()
], asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg
    });
  }

  const { name, email } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name, email },
    {
      new: true,
      runValidators: true
    }
  );

  res.status(200).json({
    success: true,
    data: user
  });
}));

// @desc    Update user tier
// @route   PUT /api/users/me/tier
// @access  Private
router.put('/me/tier', [
  body('tier', 'Please select a tier').isIn(['basic', 'standard', 'premium'])
], asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg
    });
  }

  const { tier } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { tier },
    {
      new: true,
      runValidators: true
    }
  );

  res.status(200).json({
    success: true,
    data: user
  });
}));

module.exports = router;