const jwt         = require('jsonwebtoken')
const scanEngine  = require('./scanEngine')

/**
 * Register all Socket.io event handlers.
 * @param {import('socket.io').Server} io
 */
function registerSocketHandlers(io) {
  // ── Auth middleware ────────────────────────────────────────────────────────
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token
      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret')
        socket.userId = decoded.id
      }
    } catch {
      // Anonymous connection — allowed
    }
    next()
  })

  io.on('connection', (socket) => {
    console.log(`[WS] Client connected: ${socket.id}${socket.userId ? ` (user: ${socket.userId})` : ' (anon)'}`)

    // Join a personal room so targeted events can be sent
    if (socket.userId) {
      socket.join(`user:${socket.userId}`)
    }

    // ── Start scan via WebSocket ────────────────────────────────────────────
    socket.on('start-scan', async ({ url }) => {
      if (!url) {
        socket.emit('scan-error', { message: 'URL is required' })
        return
      }

      // Normalise URL
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url
      }

      socket.emit('scan-log', { message: `Initiating WebSocket scan: ${url}`, type: 'info', time: new Date().toISOString() })

      try {
        const result = await scanEngine.analyze(url, (log) => {
          socket.emit('scan-log', { ...log, time: new Date().toISOString() })
        })

        socket.emit('scan-complete', result)
      } catch (err) {
        socket.emit('scan-error', { message: err.message })
      }
    })

    socket.on('disconnect', (reason) => {
      console.log(`[WS] Client disconnected: ${socket.id} (${reason})`)
    })
  })
}

module.exports = { registerSocketHandlers }
