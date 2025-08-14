const express = require('express');
const { body, validationResult } = require('express-validator');
const asyncHandler = require('../utils/asyncHandler');
const Workout = require('../models/Workout');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes below this middleware require authentication
router.use(protect);

// @desc    Get all workouts for current user
// @route   GET /api/workouts
// @access  Private
router.get('/', asyncHandler(async (req, res, next) => {
  const workouts = await Workout.find({ user: req.user.id });
  
  res.status(200).json({
    success: true,
    count: workouts.length,
    data: workouts
  });
}));

// @desc    Get single workout
// @route   GET /api/workouts/:id
// @access  Private
router.get('/:id', asyncHandler(async (req, res, next) => {
  const workout = await Workout.findOne({
    _id: req.params.id,
    user: req.user.id
  });
  
  if (!workout) {
    return res.status(404).json({
      success: false,
      error: 'Workout not found'
    });
  }
  
  res.status(200).json({
    success: true,
    data: workout
  });
}));

// @desc    Create new workout
// @route   POST /api/workouts
// @access  Private
router.post('/', [
  body('name', 'Please add a name').notEmpty(),
  body('category', 'Please add a category').isIn(['Chest', 'Legs', 'Back', 'Shoulders', 'Arms', 'Core', 'Cardio', 'Other']),
  body('difficulty', 'Please add a difficulty level').isIn(['beginner', 'intermediate', 'advanced']),
  body('sets', 'Please add number of sets').isNumeric({ min: 1 }),
  body('reps', 'Please add number of reps').isNumeric({ min: 1 })
], asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg
    });
  }

  req.body.user = req.user.id;
  const workout = await Workout.create(req.body);

  res.status(201).json({
    success: true,
    data: workout
  });
}));

// @desc    Update workout
// @route   PUT /api/workouts/:id
// @access  Private
router.put('/:id', [
  body('name', 'Please add a name').notEmpty()
], asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg
    });
  }

  let workout = await Workout.findOne({
    _id: req.params.id,
    user: req.user.id
  });
  
  if (!workout) {
    return res.status(404).json({
      success: false,
      error: 'Workout not found'
    });
  }

  workout = await Workout.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: workout
  });
}));

// @desc    Delete workout
// @route   DELETE /api/workouts/:id
// @access  Private
router.delete('/:id', asyncHandler(async (req, res, next) => {
  const workout = await Workout.findOne({
    _id: req.params.id,
    user: req.user.id
  });
  
  if (!workout) {
    return res.status(404).json({
      success: false,
      error: 'Workout not found'
    });
  }

  await workout.remove();

  res.status(200).json({
    success: true,
    data: {}
  });
}));

// @desc    Toggle workout completion status
// @route   PUT /api/workouts/:id/complete
// @access  Private
router.put('/:id/complete', asyncHandler(async (req, res, next) => {
  let workout = await Workout.findOne({
    _id: req.params.id,
    user: req.user.id
  });
  
  if (!workout) {
    return res.status(404).json({
      success: false,
      error: 'Workout not found'
    });
  }

  workout = await Workout.findByIdAndUpdate(req.params.id, {
    completed: !workout.completed
  }, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: workout
  });
}));

module.exports = router;