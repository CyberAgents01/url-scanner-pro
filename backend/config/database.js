const mongoose = require('mongoose')

// Global database state
let dbConnected = false
let dbConnection = null

/**
 * Connect to MongoDB with optional logic.
 * Returns connection status for use throughout the app
 */
async function connectDB() {
  // Check if MongoDB is explicitly disabled or URI is missing
  const mongoDisabled = process.env.MONGODB_DISABLED === 'true'
  const mongoUri = process.env.MONGODB_URI
  
  // Skip DB connection if disabled or no URI provided
  if (mongoDisabled || !mongoUri || mongoUri.trim() === '') {
    const reason = mongoDisabled ? 'MongoDB explicitly disabled' : 'No MongoDB URI provided'
    console.log(`⬡  ${reason}. Running without database.`)
    console.log('⬡  Application will run in no-database mode.')
    return { connected: false, reason }
  }

  try {
    console.log('⬡  Attempting MongoDB connection...')
    dbConnection = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    })
    dbConnected = true
    console.log(`⬡  MongoDB connected: ${mongoose.connection.host}`)
    return { connected: true, host: mongoose.connection.host }
  } catch (err) {
    dbConnected = false
    dbConnection = null
    console.error('⬡  MongoDB connection failed:', err.message)
    console.warn('⬡  Continuing without database (features will use fallbacks)\n')
    return { connected: false, error: err.message }
  }
}

// Connection event handlers
mongoose.connection.on('error', (err) => {
  if (err) {
    console.error('MongoDB error:', err.message)
    dbConnected = false
  }
})

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected')
  dbConnected = false
})

// Helper functions for database status
function isDatabaseConnected() {
  return dbConnected
}

function getDatabaseStatus() {
  return {
    connected: dbConnected,
    connection: dbConnection,
    host: dbConnected ? mongoose.connection.host : null
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  if (dbConnected) {
    console.log('⬡  Closing MongoDB connection...')
    await mongoose.connection.close()
    process.exit(0)
  } else {
    console.log('⬡  Shutting down (no database connection to close)')
    process.exit(0)
  }
})

module.exports = {
  connectDB,
  isDatabaseConnected,
  getDatabaseStatus
}
