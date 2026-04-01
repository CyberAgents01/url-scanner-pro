/**
 * Global Express error handler.
 * Catches all errors passed via next(err).
 */
exports.errorHandler = (err, req, res, next) => {
  // Log the full error in non-production environments
  if (process.env.NODE_ENV !== 'production') {
    console.error('[ERROR]', err.stack || err.message)
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message)
    return res.status(400).json({ message: messages[0], errors: messages })
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field'
    return res.status(409).json({ message: `${field} already exists.` })
  }

  // Mongoose cast error (bad ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format.' })
  }

  // JWT errors (shouldn't reach here, but just in case)
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ message: 'Invalid token.' })
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Token expired. Please log in again.' })
  }

  // Default
  const status = err.statusCode || err.status || 500
  const message = status === 500
    ? 'An internal server error occurred.'
    : err.message || 'Something went wrong.'

  res.status(status).json({ message })
}
