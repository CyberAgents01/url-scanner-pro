import React from 'react'

const STAGES = [
  'DNS Resolve',
  'SSL Check',
  'Domain Age',
  'Redirect Chain',
  'Phishing Scan',
  'Safe Browsing',
  'Risk Score',
]

/**
 * progress: 0–100
 * currentStage: index of the active stage (0-based)
 * stageStatuses: array of 'waiting' | 'active' | 'done' | 'warn'
 * label: current step description
 */
export default function ScanProgress({ progress = 0, label = '', stageStatuses = [] }) {
  const STATUS_STYLES = {
    waiting: { border: 'rgba(205,214,244,0.2)', color: 'rgba(205,214,244,0.3)', bg: 'transparent', anim: 'none' },
    active:  { border: '#00d4ff',               color: '#00d4ff',               bg: 'rgba(0,212,255,0.1)', anim: 'stagePulse 0.8s infinite' },
    done:    { border: '#00ff88',               color: '#00ff88',               bg: 'rgba(0,255,136,0.08)', anim: 'none' },
    warn:    { border: '#ffcc00',               color: '#ffcc00',               bg: 'rgba(255,204,0,0.08)', anim: 'none' },
  }

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', fontFamily: '"Share Tech Mono"', fontSize: '0.73rem', color: 'rgba(0,212,255,0.7)' }}>
        <span>{label || 'Initializing...'}</span>
        <span>{Math.round(progress)}%</span>
      </div>

      {/* Bar */}
      <div style={{ height: 3, background: 'rgba(0,212,255,0.1)', borderRadius: 2, overflow: 'hidden', position: 'relative' }}>
        <div style={{
          height: '100%',
          width: `${progress}%`,
          background: 'linear-gradient(90deg, #a855f7, #00d4ff, #00ff88)',
          borderRadius: 2,
          transition: 'width 0.3s ease',
          position: 'relative',
        }}>
          {progress > 0 && progress < 100 && (
            <div style={{
              position: 'absolute', right: -4, top: -3,
              width: 9, height: 9, borderRadius: '50%',
              background: '#00d4ff',
              boxShadow: '0 0 8px #00d4ff',
            }} />
          )}
        </div>
      </div>

      {/* Stage pills */}
      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.8rem', flexWrap: 'wrap' }}>
        {STAGES.map((name, i) => {
          const status = stageStatuses[i] || 'waiting'
          const s = STATUS_STYLES[status]
          return (
            <span
              key={name}
              style={{
                padding: '0.22rem 0.65rem',
                borderRadius: 20,
                fontFamily: '"Share Tech Mono"', fontSize: '0.67rem',
                border: `1px solid ${s.border}`,
                color: s.color,
                background: s.bg,
                animation: s.anim,
                transition: 'all 0.3s',
              }}
            >
              {name}
            </span>
          )
        })}
      </div>

      <style>{`
        @keyframes stagePulse {
          0%,100% { box-shadow: 0 0 4px rgba(0,212,255,0.3); }
          50%      { box-shadow: 0 0 12px rgba(0,212,255,0.7); }
        }
      `}</style>
    </div>
  )
}
