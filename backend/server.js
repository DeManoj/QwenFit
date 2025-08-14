const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { limiter, xssProtection, hppProtection, mongoSanitizeMiddleware } = require('./middleware/security');

// Load env vars
dotenv.config({ path: './.env' });

// Connect to database
connectDB();

const app = express();

// Security middleware
app.use(helmet()); // Security headers
app.use(limiter); // Rate limiting
app.use(xssProtection); // XSS protection
app.use(mongoSanitizeMiddleware); // MongoDB sanitize
app.use(hppProtection); // HTTP parameter pollution protection

// Middleware
app.use(cors()); // Enable CORS
app.use(morgan('dev')); // Logging
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: false })); // Parse URL-encoded bodies

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/gyms', require('./routes/gyms'));
app.use('/api/workouts', require('./routes/workouts'));
app.use('/api/challenges', require('./routes/challenges'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Server Error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});