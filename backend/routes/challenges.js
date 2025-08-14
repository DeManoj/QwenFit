const express = require('express');
const { body, validationResult } = require('express-validator');
const asyncHandler = require('../utils/asyncHandler');
const Challenge = require('../models/Challenge');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all challenges
// @route   GET /api/challenges
// @access  Public
router.get('/', asyncHandler(async (req, res, next) => {
  const challenges = await Challenge.find();
  
  res.status(200).json({
    success: true,
    count: challenges.length,
    data: challenges
  });
}));

// @desc    Get single challenge
// @route   GET /api/challenges/:id
// @access  Public
router.get('/:id', asyncHandler(async (req, res, next) => {
  const challenge = await Challenge.findById(req.params.id);
  
  if (!challenge) {
    return res.status(404).json({
      success: false,
      error: 'Challenge not found'
    });
  }
  
  res.status(200).json({
    success: true,
    data: challenge
  });
}));

// @desc    Create new challenge
// @route   POST /api/challenges
// @access  Private (Admin only)
router.post('/', [
  protect,
  authorize('premium'),
  body('title', 'Please add a title').notEmpty(),
  body('description', 'Please add a description').notEmpty(),
  body('duration', 'Please add a duration').notEmpty(),
  body('difficulty', 'Please add a difficulty level').isIn(['beginner', 'intermediate', 'advanced'])
], asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg
    });
  }

  const challenge = await Challenge.create(req.body);

  res.status(201).json({
    success: true,
    data: challenge
  });
}));

// @desc    Update challenge
// @route   PUT /api/challenges/:id
// @access  Private (Admin only)
router.put('/:id', [
  protect,
  authorize('premium'),
  body('title', 'Please add a title').notEmpty()
], asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg
    });
  }

  let challenge = await Challenge.findById(req.params.id);
  
  if (!challenge) {
    return res.status(404).json({
      success: false,
      error: 'Challenge not found'
    });
  }

  challenge = await Challenge.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: challenge
  });
}));

// @desc    Delete challenge
// @route   DELETE /api/challenges/:id
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('premium'), asyncHandler(async (req, res, next) => {
  const challenge = await Challenge.findById(req.params.id);
  
  if (!challenge) {
    return res.status(404).json({
      success: false,
      error: 'Challenge not found'
    });
  }

  await challenge.remove();

  res.status(200).json({
    success: true,
    data: {}
  });
}));

// @desc    Join challenge
// @route   PUT /api/challenges/:id/join
// @access  Private
router.put('/:id/join', protect, asyncHandler(async (req, res, next) => {
  let challenge = await Challenge.findById(req.params.id);
  
  if (!challenge) {
    return res.status(404).json({
      success: false,
      error: 'Challenge not found'
    });
  }

  challenge = await Challenge.findByIdAndUpdate(req.params.id, {
    participants: challenge.participants + 1,
    progress: challenge.progress + 5
  }, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: challenge
  });
}));

module.exports = router;