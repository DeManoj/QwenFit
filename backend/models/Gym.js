const mongoose = require('mongoose');

const GymSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    unique: true,
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  address: {
    type: String,
    required: [true, 'Please add an address']
  },
  location: {
    // GeoJSON Point
    type: {
      type: String,
      enum: ['Point']
    },
    coordinates: {
      type: [Number],
      index: '2dsphere'
    },
    formattedAddress: String
  },
  distance: {
    type: String
  },
  rating: {
    type: Number,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot be more than 5']
  },
  members: {
    type: String
  },
  tier: {
    type: String,
    required: [true, 'Please add a tier'],
    enum: ['basic', 'standard', 'premium']
  },
  image: {
    type: String,
    default: 'https://placehold.co/400x250'
  },
  facilities: {
    type: [String],
    required: [true, 'Please add facilities']
  },
  price: {
    type: String,
    required: [true, 'Please add a price']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Gym', GymSchema);