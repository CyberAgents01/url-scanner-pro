import React from 'react'
import { motion } from 'framer-motion'

const STATUS_MAP = {
  pass: { icon: '✓', bg: 'rgba(0,255,136,0.12)', border: 'rgba(0,255,136,0.4)', color: '#00ff88' },
  fail: { icon: '✗', bg: 'rgba(255,51,102,0.12)', border: 'rgba(255,51,102,0.4)', color: '#ff3366' },
  warn: { icon: '!', bg: 'rgba(255,204,0,0.12)',  border: 'rgba(255,204,0,0.4)',  color: '#ffcc00' },
  skip: { icon: '−', bg: 'rgba(205,214,244,0.06)', border: 'rgba(205,214,244,0.15)', color: 'rgba(205,214,244,0.35)' },
}

export default function SecurityChecks({ checks }) {
  return (
    <div style={{
      border: '1px solid rgba(0,212,255,0.15)',
      borderRadius: 8,
      backdropFilter: 'blur(15px)',
      background: 'rgba(8,18,28,0.7)',
      overflow: 'hidden',
    }}>
      <div style={{ padding: '0.75rem 1rem', background: 'rgba(0,212,255,0.04)', borderBottom: '1px solid rgba(0,212,255,0.1)', fontFamily: '"Share Tech Mono"', fontSize: '0.68rem', color: 'rgba(0,212,255,0.55)', letterSpacing: 1 }}>
        // SECURITY CHECKS
      </div>

      {!checks || checks.length === 0 ? (
        <div style={{ padding: '1.5rem', textAlign: 'center', fontFamily: '"Share Tech Mono"', fontSize: '0.72rem', color: 'rgba(205,214,244,0.25)' }}>
          No checks run yet
        </div>
      ) : (
        checks.map((check, i) => {
          const s = STATUS_MAP[check.status] || STATUS_MAP.skip
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '0.65rem 1rem',
                borderBottom: i < checks.length - 1 ? '1px solid rgba(0,212,255,0.05)' : 'none',
              }}
            >
              {/* Status icon */}
              <div style={{
                width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700,
                background: s.bg, border: `1px solid ${s.border}`, color: s.color,
              }}>
                {s.icon}
              </div>

              {/* Label */}
              <span style={{ flex: 1, fontSize: '0.82rem', color: '#cdd6f4' }}>
                {check.label}
              </span>

              {/* Detail */}
              <span style={{ fontFamily: '"Share Tech Mono"', fontSize: '0.68rem', color: 'rgba(205,214,244,0.4)', textAlign: 'right', maxWidth: 160 }}>
                {check.detail}
              </span>
            </motion.div>
          )
        })
      )}
    </div>
  )
}
