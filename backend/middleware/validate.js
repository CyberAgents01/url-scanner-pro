const { validationResult } = require('express-validator')

/**
 * Runs after express-validator chains.
 * Returns 400 with structured errors if validation failed.
 */
exports.validate = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    const first = errors.array()[0]
    return res.status(400).json({
      message: first.msg,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    })
  }
  next()
}
