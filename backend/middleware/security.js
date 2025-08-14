const rateLimit = require('express-rate-limit');
const xss = require('xss-clean');
const hpp = require('hpp');
const mongoSanitize = require('express-mongo-sanitize');

// Rate limiting middleware
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later'
  }
});

// XSS protection middleware
const xssProtection = xss();

// HTTP parameter pollution protection middleware
const hppProtection = hpp({
  whitelist: [
    'name',
    'category',
    'difficulty',
    'tier'
  ]
});

// MongoDB sanitize middleware
const mongoSanitizeMiddleware = mongoSanitize();

module.exports = {
  limiter,
  xssProtection,
  hppProtection,
  mongoSanitizeMiddleware
};