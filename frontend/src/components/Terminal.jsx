import React, { useEffect, useRef } from 'react'

const TAG_MAP = {
  info:    '[INFO]',
  warn:    '[WARN]',
  danger:  '[ALERT]',
  success: '[PASS]',
  muted:   '[SYS]',
}

const COLOR_MAP = {
  info:    'rgba(0,212,255,0.85)',
  warn:    '#ffcc00',
  danger:  '#ff3366',
  success: '#00ff88',
  muted:   'rgba(205,214,244,0.3)',
}

export default function Terminal({ logs }) {
  const bodyRef = useRef(null)

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight
    }
  }, [logs])

  const fmt = (iso) =>
    new Date(iso).toLocaleTimeString('en-GB', {
      hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit',
    })

  return (
    <div style={{
      border: '1px solid rgba(0,212,255,0.15)',
      borderRadius: 8,
      background: 'rgba(4,8,12,0.92)',
      overflow: 'hidden',
      backdropFilter: 'blur(15px)',
    }}>
      {/* Title bar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '0.65rem 1rem',
        background: 'rgba(0,0,0,0.35)',
        borderBottom: '1px solid rgba(0,212,255,0.1)',
      }}>
        {['#ff5f57', '#ffbd2e', '#28c840'].map((c, i) => (
          <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
        ))}
        <span style={{ fontFamily: '"Share Tech Mono"', fontSize: '0.68rem', color: 'rgba(205,214,244,0.35)', marginLeft: 6, letterSpacing: 1 }}>
          // SCAN_ENGINE v2.4.1 — LIVE OUTPUT
        </span>
      </div>

      {/* Log body */}
      <div
        ref={bodyRef}
        style={{
          padding: '1rem',
          minHeight: 280,
          maxHeight: 360,
          overflowY: 'auto',
          fontFamily: '"Share Tech Mono", monospace',
          fontSize: '0.77rem',
          lineHeight: 1.85,
        }}
      >
        {logs.map((log, i) => (
          <div
            key={i}
            style={{
              color: COLOR_MAP[log.type] || COLOR_MAP.info,
              animation: 'logAppear 0.3s ease forwards',
            }}
          >
            <span style={{ color: 'rgba(205,214,244,0.25)', marginRight: 6 }}>
              [{fmt(log.time)}]
            </span>
            <span style={{ fontWeight: 700, marginRight: 6 }}>
              {TAG_MAP[log.type] || '[INFO]'}
            </span>
            {log.message}
          </div>
        ))}

        {/* Blinking cursor */}
        <span style={{
          display: 'inline-block',
          width: 8, height: 13,
          background: '#00d4ff',
          animation: 'blink 1s step-end infinite',
          verticalAlign: 'middle',
          marginTop: 4,
        }} />
      </div>

      <style>{`
        @keyframes logAppear {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: none; }
        }
        @keyframes blink {
          0%,100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  )
}
