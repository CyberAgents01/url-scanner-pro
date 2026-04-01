/**
 * URL Scanner Pro — Backend Server
 * Express + Socket.io + MongoDB
 */

require('dotenv').config()

const express    = require('express')
const http       = require('http')
const { Server } = require('socket.io')
const cors       = require('cors')
const helmet     = require('helmet')
const morgan     = require('morgan')

const { connectDB, isDatabaseConnected } = require('./config/database')
const authRoutes = require('./routes/auth')
const scanRoutes = require('./routes/scan')
const { apiLimiter } = require('./middleware/rateLimiter')
const { errorHandler } = require('./middleware/errorHandler')
const { registerSocketHandlers } = require('./services/socketService')

const app    = express()
const server = http.createServer(app)

// ── Socket.io ────────────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
})

// Make io available in route handlers via req.io
app.set('io', io)

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false,
}))

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}))

app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'))
}

// Global API rate limiter
app.use('/api/', apiLimiter)

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes)
app.use('/api/scan', scanRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  })
})

// 404
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint not found' })
})

// Global error handler
app.use(errorHandler)

// ── WebSocket handlers ────────────────────────────────────────────────────────
registerSocketHandlers(io)

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000

// Start server regardless of database connection
connectDB().then((dbResult) => {
  server.listen(PORT, () => {
    console.log(`\n⬡  URL Scanner Pro backend running on port ${PORT}`)
    console.log(`⬡  WebSocket server ready`)
    console.log(`⬡  Database: ${dbResult.connected ? 'CONNECTED' : 'DISABLED'}`)
    if (dbResult.connected) {
      console.log(`⬡  MongoDB Host: ${dbResult.host}`)
    } else {
      console.log(`⬡  Reason: ${dbResult.reason || dbResult.error || 'Unknown'}`)
    }
    console.log(`⬡  Mode: ${process.env.NODE_ENV || 'development'}\n`)
  })
}).catch((err) => {
  console.error('⬡  Failed to start server:', err.message)
  process.exit(1)
})
