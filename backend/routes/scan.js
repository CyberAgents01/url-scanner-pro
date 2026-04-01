const express = require('express')
const { body, query } = require('express-validator')
const {
  runScan,
  getHistory,
  getScanById,
  clearHistory,
} = require('../controllers/scanController')
const { protect, optionalAuth } = require('../middleware/auth')
const { validate }              = require('../middleware/validate')
const { scanLimiter }           = require('../middleware/rateLimiter')

const router = express.Router()

// POST /api/scan  — run a scan (auth optional; anonymous scans allowed)
router.post(
  '/',
  scanLimiter,
  optionalAuth,
  [
    body('url')
      .trim()
      .notEmpty().withMessage('URL is required')
      .isURL({ require_protocol: false, require_tld: true })
      .withMessage('Please provide a valid URL'),
  ],
  validate,
  runScan
)

// GET /api/scan/history  — get scan history (protected)
router.get(
  '/history',
  protect,
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('verdict').optional().isIn(['safe', 'suspicious', 'dangerous']),
  ],
  validate,
  getHistory
)

// DELETE /api/scan/history  — clear history (protected)
router.delete('/history', protect, clearHistory)

// GET /api/scan/:id  — get a single scan result (protected)
router.get('/:id', protect, getScanById)

module.exports = router
