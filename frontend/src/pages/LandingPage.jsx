import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import Logo from '../components/Logo.jsx'

const FEATURES = [
  { icon: '🔐', title: 'SSL Analysis',        desc: 'Deep certificate validation, expiry checks, and TLS chain verification.' },
  { icon: '🧬', title: 'Phishing Detection',  desc: 'Pattern-based analysis against known phishing signatures and typosquatting.' },
  { icon: '🌐', title: 'Domain Intelligence', desc: 'Age, reputation, and WHOIS analysis to surface newly registered threats.' },
  { icon: '⚡', title: 'Real-time Logs',       desc: 'Live WebSocket-streamed scan events in a hacker-style terminal.' },
  { icon: '🛡️', title: 'Safe Browsing',        desc: 'Cross-reference against Google Safe Browsing and threat intelligence feeds.' },
  { icon: '📊', title: 'Risk Scoring',         desc: 'Composite 0–100 risk score with colour-coded verdict (Safe / Suspicious / Dangerous).' },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const titleRef = useRef(null)
  const [counter, setCounter] = useState(1200000)

  // GSAP title shimmer on mount
  useEffect(() => {
    if (titleRef.current) {
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: 0.4 }
      )
    }
    const id = setInterval(() => setCounter((c) => c + Math.floor(Math.random() * 3) + 1), 2500)
    return () => clearInterval(id)
  }, [])

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: 'easeOut' },
  })

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '3rem 2rem', textAlign: 'center',
        minHeight: 'calc(100vh - 70px)',
        position: 'relative', zIndex: 1,
      }}
    >
      {/* Logo */}
      <motion.div {...fadeUp(0.1)} style={{ marginBottom: '2rem' }}>
        <Logo size="large" />
      </motion.div>

      {/* Eyebrow */}
      <motion.div {...fadeUp(0.2)} style={{ fontFamily: '"Share Tech Mono"', fontSize: '0.75rem', color: '#a855f7', letterSpacing: 4, textTransform: 'uppercase', marginBottom: '1.5rem' }}>
        ⬡ Advanced Threat Intelligence Platform
      </motion.div>

      {/* Hero title */}
      <h1
        ref={titleRef}
        style={{ fontFamily: '"Orbitron"', fontSize: 'clamp(2.4rem, 6vw, 4.8rem)', fontWeight: 900, lineHeight: 1.1, marginBottom: '1.5rem', opacity: 0 }}
      >
        Scan. Analyze.{' '}
        <span style={{ color: '#00d4ff', textShadow: '0 0 30px rgba(0,212,255,0.5)' }}>Detect</span>{' '}
        <span style={{ color: '#a855f7', textShadow: '0 0 30px rgba(168,85,247,0.5)' }}>Threats.</span>
      </h1>

      {/* Sub */}
      <motion.p {...fadeUp(0.6)} style={{ fontSize: '1.1rem', color: 'rgba(205,214,244,0.6)', maxWidth: 560, margin: '0 auto 2.5rem', fontWeight: 400 }}>
        Enterprise-grade URL analysis powered by multi-vector scanning. Identify phishing, malware, and suspicious redirects in milliseconds.
      </motion.p>

      {/* Stats pills */}
      <motion.div {...fadeUp(0.8)} style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '2.8rem' }}>
        {[
          { val: `${(counter / 1_000_000).toFixed(1)}M`, label: 'URLs Scanned' },
          { val: '98.7%',  label: 'Detection Rate' },
          { val: '<2s',    label: 'Avg Scan Time' },
          { val: '24 / 7', label: 'Live Intelligence' },
        ].map(({ val, label }) => (
          <div key={label} style={{ padding: '0.45rem 1.1rem', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 30, fontFamily: '"Share Tech Mono"', fontSize: '0.77rem', backdropFilter: 'blur(10px)', background: 'rgba(8,18,28,0.6)' }}>
            <span style={{ color: '#00d4ff', fontWeight: 700 }}>{val}</span>
            {' '}{label}
          </div>
        ))}
      </motion.div>

      {/* CTAs */}
      <motion.div {...fadeUp(1.0)} style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {/* Primary CTA */}
        <button
          onClick={() => navigate('/scan')}
          style={{
            padding: '1rem 2.5rem',
            background: 'transparent',
            border: '1.5px solid #00d4ff',
            borderRadius: 4,
            fontFamily: '"Orbitron"', fontSize: '0.82rem', fontWeight: 700,
            letterSpacing: 2, color: '#00d4ff',
            cursor: 'pointer', textTransform: 'uppercase',
            boxShadow: '0 0 20px rgba(0,212,255,0.2)',
            transition: 'all 0.3s',
            position: 'relative', overflow: 'hidden',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 0 40px rgba(0,212,255,0.45), 0 0 80px rgba(0,212,255,0.15)'
            e.currentTarget.style.transform = 'translateY(-2px)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 0 20px rgba(0,212,255,0.2)'
            e.currentTarget.style.transform = 'none'
          }}
        >
          ⬡ Start Scanning
        </button>

        <button
          onClick={() => navigate('/history')}
          style={{
            padding: '1rem 2rem',
            background: 'rgba(168,85,247,0.08)',
            border: '1.5px solid rgba(168,85,247,0.45)',
            borderRadius: 4,
            fontFamily: '"Rajdhani"', fontSize: '0.9rem', fontWeight: 600,
            letterSpacing: 1, color: '#a855f7',
            cursor: 'pointer', textTransform: 'uppercase',
            transition: 'all 0.3s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(168,85,247,0.18)'; e.currentTarget.style.boxShadow = '0 0 20px rgba(168,85,247,0.3)' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(168,85,247,0.08)'; e.currentTarget.style.boxShadow = 'none' }}
        >
          View History
        </button>
      </motion.div>

      {/* Feature grid */}
      <motion.div
        {...fadeUp(1.2)}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.2rem',
          maxWidth: 960,
          width: '100%',
          margin: '4rem auto 0',
        }}
      >
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            whileHover={{ y: -4, borderColor: 'rgba(0,212,255,0.4)' }}
            style={{
              padding: '1.4rem',
              border: '1px solid rgba(0,212,255,0.12)',
              borderRadius: 8,
              backdropFilter: 'blur(15px)',
              background: 'rgba(8,18,28,0.6)',
              textAlign: 'left',
              cursor: 'default',
              transition: 'border-color 0.3s',
            }}
          >
            <div style={{ fontSize: '1.4rem', marginBottom: '0.7rem' }}>{f.icon}</div>
            <h3 style={{ fontFamily: '"Orbitron"', fontSize: '0.72rem', fontWeight: 700, color: '#00d4ff', letterSpacing: 1, marginBottom: '0.45rem', textTransform: 'uppercase' }}>
              {f.title}
            </h3>
            <p style={{ fontSize: '0.83rem', color: 'rgba(205,214,244,0.55)', lineHeight: 1.55 }}>
              {f.desc}
            </p>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  )
}
