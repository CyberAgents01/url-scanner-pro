const Scan         = require('../models/Scan')
const User         = require('../models/User')
const scanEngine   = require('../services/scanEngine')
const { isDatabaseConnected } = require('../config/database')

// ── Run scan ──────────────────────────────────────────────────────────────────
exports.runScan = async (req, res, next) => {
  const startTime = Date.now()
  const io = req.app.get('io')

  try {
    let { url } = req.body

    // Normalise URL
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url
    }

    // Run scan engine (works regardless of database)
    const result = await scanEngine.analyze(url, (log) => {
      // Emit real-time log to this user's socket room (only if DB connected)
      if (req.user && io && isDatabaseConnected()) {
        io.to(`user:${req.user.id}`).emit('scan-log', log)
      }
    })

    const scanDurationMs = Date.now() - startTime

    // Persist to MongoDB only if database is available
    let savedScan = null
    if (isDatabaseConnected()) {
      try {
        savedScan = await Scan.create({
          user:       req.user?.id || null,
          url:        result.url,
          domain:     result.domain,
          protocol:   result.protocol,
          path:       result.path,
          ip:         result.ip,
          ssl:        result.ssl,
          isHTTPS:    result.isHTTPS,
          domainAge:  result.domainAge,
          subdomains: result.subdomains,
          redirectChain: result.redirectChain,
          score:      result.score,
          verdict:    result.verdict,
          checks:     result.checks,
          scanDurationMs,
        })

        // Increment user's scan count
        if (req.user) {
          await User.findByIdAndUpdate(req.user.id, { $inc: { scanCount: 1 } })
        }
      } catch (dbErr) {
        // DB save failed — continue without DB persistence
        console.warn('[scan] DB save failed:', dbErr.message)
      }
    } else {
      console.log('[scan] Database disabled - scan result not persisted')
    }

    res.json({
      ...result,
      id: savedScan?._id,
      scanDurationMs,
      scannedAt: new Date().toISOString(),
      date: new Date().toLocaleString(),
      persisted: isDatabaseConnected()
    })
  } catch (err) {
    next(err)
  }
}

// ── Get history ───────────────────────────────────────────────────────────────
exports.getHistory = async (req, res, next) => {
  // Check if database is available
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      message: 'Scan history is temporarily unavailable (database disabled)',
      code: 'DATABASE_DISABLED',
      scans: [],
      pagination: { page: 1, limit: 50, total: 0, pages: 0 }
    })
  }

  try {
    const page    = req.query.page    || 1
    const limit   = req.query.limit   || 50
    const verdict = req.query.verdict

    const filter = { user: req.user.id }
    if (verdict) filter.verdict = verdict

    const [scans, total] = await Promise.all([
      Scan.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Scan.countDocuments(filter),
    ])

    res.json({
      scans: scans.map((s) => ({
        ...s,
        date: new Date(s.createdAt).toLocaleString(),
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (err) {
    next(err)
  }
}

// ── Get single scan ───────────────────────────────────────────────────────────
exports.getScanById = async (req, res, next) => {
  // Check if database is available
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      message: 'Scan lookup is temporarily unavailable (database disabled)',
      code: 'DATABASE_DISABLED'
    })
  }

  try {
    const scan = await Scan.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).lean()

    if (!scan) {
      return res.status(404).json({ message: 'Scan not found' })
    }

    res.json({ ...scan, date: new Date(scan.createdAt).toLocaleString() })
  } catch (err) {
    next(err)
  }
}

// ── Clear history ─────────────────────────────────────────────────────────────
exports.clearHistory = async (req, res, next) => {
  // Check if database is available
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      message: 'History clearing is temporarily unavailable (database disabled)',
      code: 'DATABASE_DISABLED'
    })
  }

  try {
    const { deletedCount } = await Scan.deleteMany({ user: req.user.id })
    res.json({ message: `${deletedCount} scan records deleted.` })
  } catch (err) {
    next(err)
  }
}
