const mongoose = require('mongoose');

const WorkoutSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    enum: ['Chest', 'Legs', 'Back', 'Shoulders', 'Arms', 'Core', 'Cardio', 'Other']
  },
  difficulty: {
    type: String,
    required: [true, 'Please add a difficulty level'],
    enum: ['beginner', 'intermediate', 'advanced']
  },
  sets: {
    type: Number,
    required: [true, 'Please add number of sets'],
    min: [1, 'Sets must be at least 1']
  },
  reps: {
    type: Number,
    required: [true, 'Please add number of reps'],
    min: [1, 'Reps must be at least 1']
  },
  completed: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Workout', WorkoutSchema);