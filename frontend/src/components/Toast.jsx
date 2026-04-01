import React, { useEffect } from 'react'
import { motion } from 'framer-motion'

const TYPE_COLORS = {
  info:    { border: 'rgba(0,212,255,0.4)',   color: '#00d4ff' },
  success: { border: 'rgba(0,255,136,0.4)',   color: '#00ff88' },
  warn:    { border: 'rgba(255,204,0,0.4)',   color: '#ffcc00' },
  error:   { border: 'rgba(255,51,102,0.4)',  color: '#ff3366' },
}

export default function Toast({ message, type = 'info', onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3500)
    return () => clearTimeout(t)
  }, [onDone])

  const { border, color } = TYPE_COLORS[type] || TYPE_COLORS.info

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 20, opacity: 0 }}
      style={{
        position: 'fixed',
        bottom: '2rem',
        right: '2rem',
        padding: '0.8rem 1.5rem',
        background: 'rgba(8,18,28,0.97)',
        border: `1px solid ${border}`,
        borderRadius: 6,
        fontFamily: '"Share Tech Mono", monospace',
        fontSize: '0.78rem',
        color,
        zIndex: 500,
        maxWidth: 340,
        boxShadow: `0 0 20px ${border}`,
      }}
    >
      {message}
    </motion.div>
  )
}
