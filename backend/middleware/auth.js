const jwt  = require('jsonwebtoken')
const User = require('../models/User')

/**
 * Protect route — JWT required.
 * Attaches req.user on success.
 */
exports.protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' })
    }

    const token = authHeader.split(' ')[1]
    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret')
    } catch {
      return res.status(401).json({ message: 'Invalid or expired token. Please log in again.' })
    }

    const user = await User.findById(decoded.id)
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists.' })
    }

    req.user = user
    next()
  } catch (err) {
    next(err)
  }
}

/**
 * Optional auth — attaches req.user if a valid token is present,
 * but does NOT block the request if no token is provided.
 */
exports.optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) return next()

    const token = authHeader.split(' ')[1]
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret')
      req.user = await User.findById(decoded.id)
    } catch {
      // Invalid token — continue as anonymous
    }
    next()
  } catch (err) {
    next(err)
  }
}
