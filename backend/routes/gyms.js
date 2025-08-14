const express = require('express');
const { body, validationResult } = require('express-validator');
const asyncHandler = require('../utils/asyncHandler');
const Gym = require('../models/Gym');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all gyms
// @route   GET /api/gyms
// @access  Public
router.get('/', asyncHandler(async (req, res, next) => {
  const gyms = await Gym.find();
  
  res.status(200).json({
    success: true,
    count: gyms.length,
    data: gyms
  });
}));

// @desc    Get single gym
// @route   GET /api/gyms/:id
// @access  Public
router.get('/:id', asyncHandler(async (req, res, next) => {
  const gym = await Gym.findById(req.params.id);
  
  if (!gym) {
    return res.status(404).json({
      success: false,
      error: 'Gym not found'
    });
  }
  
  res.status(200).json({
    success: true,
    data: gym
  });
}));

// @desc    Create new gym
// @route   POST /api/gyms
// @access  Private (Admin only)
router.post('/', [
  protect,
  authorize('premium'),
  body('name', 'Please add a name').notEmpty(),
  body('address', 'Please add an address').notEmpty(),
  body('tier', 'Please add a tier').isIn(['basic', 'standard', 'premium'])
], asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg
    });
  }

  const gym = await Gym.create(req.body);

  res.status(201).json({
    success: true,
    data: gym
  });
}));

// @desc    Update gym
// @route   PUT /api/gyms/:id
// @access  Private (Admin only)
router.put('/:id', [
  protect,
  authorize('premium'),
  body('name', 'Please add a name').notEmpty()
], asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg
    });
  }

  let gym = await Gym.findById(req.params.id);
  
  if (!gym) {
    return res.status(404).json({
      success: false,
      error: 'Gym not found'
    });
  }

  gym = await Gym.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: gym
  });
}));

// @desc    Delete gym
// @route   DELETE /api/gyms/:id
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('premium'), asyncHandler(async (req, res, next) => {
  const gym = await Gym.findById(req.params.id);
  
  if (!gym) {
    return res.status(404).json({
      success: false,
      error: 'Gym not found'
    });
  }

  await gym.remove();

  res.status(200).json({
    success: true,
    data: {}
  });
}));

// @desc    Search gyms by location
// @route   GET /api/gyms/search/:zipcode/:distance
// @access  Public
router.get('/search/:zipcode/:distance', asyncHandler(async (req, res, next) => {
  // This would integrate with a geocoding service in a real implementation
  // For now, we'll return all gyms
  const gyms = await Gym.find();
  
  res.status(200).json({
    success: true,
    count: gyms.length,
    data: gyms
  });
}));

module.exports = router;