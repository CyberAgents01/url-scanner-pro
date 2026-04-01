import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

const VERDICT_STYLES = {
  safe:       { color: '#00ff88', label: 'SAFE',       shadow: 'rgba(0,255,136,0.3)' },
  suspicious: { color: '#ffcc00', label: 'SUSPICIOUS', shadow: 'rgba(255,204,0,0.3)' },
  dangerous:  { color: '#ff3366', label: 'DANGEROUS',  shadow: 'rgba(255,51,102,0.3)' },
  awaiting:   { color: 'rgba(205,214,244,0.3)', label: 'AWAITING', shadow: 'transparent' },
}

/**
 * Animated semicircle gauge.
 * score: 0–100
 * verdict: 'safe' | 'suspicious' | 'dangerous' | null
 */
export default function ThreatGauge({ score = 0, verdict = null }) {
  const [displayed, setDisplayed] = useState(0)

  // Animate counter up to score
  useEffect(() => {
    if (score === 0) { setDisplayed(0); return }
    let current = 0
    const step = Math.ceil(score / 25)
    const id = setInterval(() => {
      current = Math.min(current + step, score)
      setDisplayed(current)
      if (current >= score) clearInterval(id)
    }, 35)
    return () => clearInterval(id)
  }, [score])

  // SVG arc path for the gauge fill
  const R  = 68
  const CX = 80
  const CY = 85
  const pct = displayed / 100

  // Start point (left end of arc)
  const sx = CX + R * Math.cos(Math.PI)   // = CX - R
  const sy = CY + R * Math.sin(Math.PI)   // = CY

  // End point
  const angle = Math.PI * pct
  const ex = CX + R * Math.cos(Math.PI + angle)
  const ey = CY + R * Math.sin(Math.PI + angle)
  const large = angle > Math.PI / 2 ? 1 : 0

  const arcPath = pct > 0
    ? `M ${sx} ${sy} A ${R} ${R} 0 ${large} 1 ${ex} ${ey}`
    : `M ${sx} ${sy} A ${R} ${R} 0 0 1 ${sx + 0.01} ${sy}`

  const vs = VERDICT_STYLES[verdict || 'awaiting']

  return (
    <div style={{
      border: '1px solid rgba(0,212,255,0.15)',
      borderRadius: 8,
      padding: '1.5rem',
      backdropFilter: 'blur(15px)',
      background: 'rgba(8,18,28,0.7)',
      textAlign: 'center',
    }}>
      <div style={{ fontFamily: '"Share Tech Mono"', fontSize: '0.68rem', color: 'rgba(205,214,244,0.35)', letterSpacing: 2, textTransform: 'uppercase', marginBottom: '1rem' }}>
        // THREAT SCORE
      </div>

      {/* SVG gauge */}
      <div style={{ position: 'relative', width: 160, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="160" height="90" viewBox="0 0 160 90" style={{ overflow: 'visible' }}>
          <defs>
            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%"   stopColor="#00ff88" />
              <stop offset="50%"  stopColor="#ffcc00" />
              <stop offset="100%" stopColor="#ff3366" />
            </linearGradient>
          </defs>
          {/* Track */}
          <path
            d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
            fill="none"
            stroke="rgba(0,212,255,0.08)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          {/* Fill */}
          <path
            d={arcPath}
            fill="none"
            stroke="url(#gaugeGrad)"
            strokeWidth="10"
            strokeLinecap="round"
            style={{ transition: 'all 0.05s linear' }}
          />
        </svg>

        {/* Score number overlay */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          textAlign: 'center',
        }}>
          <span style={{
            fontFamily: '"Orbitron"', fontSize: '2.1rem', fontWeight: 900, lineHeight: 1,
            color: vs.color,
            textShadow: `0 0 20px ${vs.shadow}`,
            transition: 'color 0.5s',
          }}>
            {displayed}
          </span>
          <div style={{ fontFamily: '"Share Tech Mono"', fontSize: '0.58rem', color: 'rgba(205,214,244,0.35)', letterSpacing: 2, marginTop: 2 }}>
            / 100
          </div>
        </div>
      </div>

      {/* Verdict badge */}
      <motion.div
        key={verdict}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: verdict ? 1 : 0.3 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        style={{
          marginTop: '1rem',
          display: 'inline-block',
          padding: '0.45rem 1.5rem',
          borderRadius: 4,
          fontFamily: '"Orbitron"', fontSize: '0.75rem', fontWeight: 700, letterSpacing: 2,
          color: vs.color,
          border: `1px solid ${vs.color}40`,
          background: `${vs.color}15`,
          boxShadow: verdict ? `0 0 15px ${vs.shadow}` : 'none',
          transition: 'all 0.5s',
          textTransform: 'uppercase',
        }}
      >
        {vs.label}
      </motion.div>
    </div>
  )
}
