const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Gym = require('./models/Gym');
const Workout = require('./models/Workout');
const Challenge = require('./models/Challenge');

// Load env vars
dotenv.config({ path: './.env' });

// Connect to DB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Read data
const users = JSON.parse(fs.readFileSync(`${__dirname}/_data/users.json`, 'utf-8'));
const gyms = JSON.parse(fs.readFileSync(`${__dirname}/_data/gyms.json`, 'utf-8'));
const workouts = JSON.parse(fs.readFileSync(`${__dirname}/_data/workouts.json`, 'utf-8'));
const challenges = JSON.parse(fs.readFileSync(`${__dirname}/_data/challenges.json`, 'utf-8'));

// Import into DB
const importData = async () => {
  try {
    await User.create(users);
    await Gym.create(gyms);
    await Workout.create(workouts);
    await Challenge.create(challenges);
    console.log('Data Imported...');
    process.exit();
  } catch (err) {
    console.error(err);
  }
};

// Delete data
const deleteData = async () => {
  try {
    await User.deleteMany();
    await Gym.deleteMany();
    await Workout.deleteMany();
    await Challenge.deleteMany();
    console.log('Data Destroyed...');
    process.exit();
  } catch (err) {
    console.error(err);
  }
};

if (process.argv[2] === '-i') {
  importData();
} else if (process.argv[2] === '-d') {
  deleteData();
}