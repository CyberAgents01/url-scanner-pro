const mongoose = require('mongoose')

const checkSchema = new mongoose.Schema(
  {
    label:  { type: String, required: true },
    status: { type: String, enum: ['pass', 'fail', 'warn', 'skip'], required: true },
    detail: { type: String, default: '' },
  },
  { _id: false }
)

const scanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    // Allow anonymous scans (user may be null)
    url:     { type: String, required: true },
    domain:  { type: String, required: true },
    protocol:{ type: String },
    path:    { type: String },

    // Network info
    ip:      { type: String },
    ssl:     { type: String },

    // Analysis results
    isHTTPS:      { type: Boolean, default: false },
    domainAge:    { type: String },
    subdomains:   { type: Number, default: 0 },
    redirectChain:{ type: String },
    score:        { type: Number, min: 0, max: 100, required: true },
    verdict:      { type: String, enum: ['safe', 'suspicious', 'dangerous'], required: true },
    checks:       [checkSchema],

    // Metadata
    scanDurationMs: { type: Number },
    engineVersion:  { type: String, default: '2.4.1' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
)

// Index for fast history queries
scanSchema.index({ user: 1, createdAt: -1 })
scanSchema.index({ domain: 1 })
scanSchema.index({ verdict: 1 })

// Virtual: formatted date
scanSchema.virtual('date').get(function () {
  return this.createdAt?.toLocaleString()
})

module.exports = mongoose.model('Scan', scanSchema)
