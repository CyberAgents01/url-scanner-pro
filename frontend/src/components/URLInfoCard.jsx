import React from 'react'
import { motion } from 'framer-motion'

const VALUE_COLORS = {
  safe:   '#00ff88',
  warn:   '#ffcc00',
  danger: '#ff3366',
  blue:   '#00d4ff',
  muted:  'rgba(205,214,244,0.5)',
}

export default function URLInfoCard({ result }) {
  if (!result) {
    return (
      <div style={{
        border: '1px solid rgba(0,212,255,0.15)',
        borderRadius: 8,
        backdropFilter: 'blur(15px)',
        background: 'rgba(8,18,28,0.7)',
        overflow: 'hidden',
      }}>
        <div style={{ padding: '0.75rem 1rem', background: 'rgba(0,212,255,0.04)', borderBottom: '1px solid rgba(0,212,255,0.1)', fontFamily: '"Share Tech Mono"', fontSize: '0.68rem', color: 'rgba(0,212,255,0.55)', letterSpacing: 1 }}>
          // URL INTELLIGENCE
        </div>
        <div style={{ padding: '2rem', textAlign: 'center', fontFamily: '"Share Tech Mono"', fontSize: '0.75rem', color: 'rgba(205,214,244,0.25)' }}>
          Scan a URL to see results
        </div>
      </div>
    )
  }

  const rows = [
    { key: 'Domain',        val: result.domain,       cls: 'blue' },
    { key: 'Protocol',      val: result.protocol?.replace(':',''), cls: result.isHTTPS ? 'safe' : 'danger' },
    { key: 'IP Address',    val: result.ip,            cls: 'blue' },
    { key: 'Domain Age',    val: result.domainAge,     cls: result.domainAge?.includes('days') ? 'warn' : 'safe' },
    { key: 'Subdomains',    val: result.subdomains,    cls: result.subdomains > 3 ? 'warn' : 'safe' },
    { key: 'Path',          val: result.path || '/',   cls: 'muted' },
    { key: 'Redirects',     val: result.redirectChain, cls: result.redirectChain?.includes('detected') ? 'warn' : 'safe' },
    { key: 'Risk Score',    val: `${result.score} / 100`, cls: result.score < 30 ? 'safe' : result.score < 65 ? 'warn' : 'danger' },
  ]

  return (
    <div style={{
      border: '1px solid rgba(0,212,255,0.15)',
      borderRadius: 8,
      backdropFilter: 'blur(15px)',
      background: 'rgba(8,18,28,0.7)',
      overflow: 'hidden',
    }}>
      <div style={{ padding: '0.75rem 1rem', background: 'rgba(0,212,255,0.04)', borderBottom: '1px solid rgba(0,212,255,0.1)', fontFamily: '"Share Tech Mono"', fontSize: '0.68rem', color: 'rgba(0,212,255,0.55)', letterSpacing: 1 }}>
        // URL INTELLIGENCE
      </div>
      <div>
        {rows.map(({ key, val }, i) => {
          const r = rows[i]
          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '0.55rem 1rem',
                borderBottom: i < rows.length - 1 ? '1px solid rgba(0,212,255,0.05)' : 'none',
              }}
            >
              <span style={{ fontFamily: '"Share Tech Mono"', fontSize: '0.7rem', color: 'rgba(205,214,244,0.4)' }}>
                {key}
              </span>
              <span style={{
                fontFamily: '"Share Tech Mono"', fontSize: '0.78rem', fontWeight: 600,
                color: VALUE_COLORS[r.cls] || VALUE_COLORS.muted,
                maxWidth: '60%', textAlign: 'right',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {String(val)}
              </span>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
