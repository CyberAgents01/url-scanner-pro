const jwt  = require('jsonwebtoken')
const User = require('../models/User')
const { isDatabaseConnected } = require('../config/database')

/**
 * Sign a JWT for a user.
 */
function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

// ── Register ───────────────────────────────────────────────────────────────
exports.register = async (req, res, next) => {
  // Check if database is available
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      message: 'Registration is temporarily unavailable (database disabled)',
      code: 'DATABASE_DISABLED'
    })
  }

  try {
    const { username, password } = req.body

    const existing = await User.findOne({ username })
    if (existing) {
      return res.status(409).json({ message: 'Username already exists.' })
    }

    const user = await User.create({ username, password })
    const token = signToken(user._id)

    res.status(201).json({
      token,
      user: { id: user._id, username }
    })
  } catch (err) {
    next(err)
  }
}

// ── Login ─────────────────────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body

    // Find user and include password field (normally excluded)
    const user = await User.findOne({ username: username.toLowerCase() }).select('+password')
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials. Access denied.' })
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials. Access denied.' })
    }

    // Update last login
    user.lastLogin = new Date()
    await user.save({ validateBeforeSave: false })

    const token = signToken(user._id)

    res.json({
      token,
      user: { id: user._id, username }
    })
  } catch (err) {
    next(err)
  }
}

// ── Get current user ──────────────────────────────────────────────────────────
exports.getMe = async (req, res, next) => {
  // Check if database is available
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      message: 'Profile lookup is temporarily unavailable (database disabled)',
      code: 'DATABASE_DISABLED'
    })
  }

  try {
    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    res.json({
      id: user._id,
      username: user.username,
      scanCount: user.scanCount || 0,
      createdAt: user.createdAt
    })
  } catch (err) {
    next(err)
  }
}
