const rateLimit = require('express-rate-limit')

/**
 * General API rate limiter — 100 requests per 15 minutes.
 */
exports.apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many requests from this IP. Please try again later.',
  },
  skip: (req) => process.env.NODE_ENV === 'test',
})

/**
 * Scan-specific limiter — stricter: 20 scans per 15 minutes.
 */
exports.scanLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.SCAN_RATE_LIMIT_MAX) || 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Scan rate limit exceeded. Please wait before scanning again.',
  },
  skip: (req) => process.env.NODE_ENV === 'test',
})
