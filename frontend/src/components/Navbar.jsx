import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import Logo from './Logo.jsx'

export default function Navbar({ onOpenAuth }) {
  const { user, logout } = useAuth()
  const navigate  = useNavigate()
  const { pathname } = useLocation()

  const tabs = [
    { label: 'Home',    path: '/' },
    { label: 'Scanner', path: '/scan' },
    { label: 'History', path: '/history' },
  ]

  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '1.1rem 2.5rem',
      borderBottom: '1px solid rgba(0,212,255,0.15)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      background: 'rgba(5,10,15,0.85)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <Logo size="medium" onClick={() => navigate('/')} />

      {/* Nav tabs */}
      <div style={{ display: 'flex', gap: '0.4rem' }}>
        {tabs.map((tab) => {
          const active = pathname === tab.path
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              style={{
                padding: '0.4rem 1.1rem',
                border: `1px solid ${active ? '#00d4ff' : 'rgba(0,212,255,0.2)'}`,
                borderRadius: 4,
                fontFamily: '"Rajdhani", sans-serif',
                fontSize: '0.82rem',
                fontWeight: 600,
                letterSpacing: '1px',
                cursor: 'pointer',
                textTransform: 'uppercase',
                background: active ? 'rgba(0,212,255,0.1)' : 'transparent',
                color: active ? '#00d4ff' : 'rgba(205,214,244,0.5)',
                boxShadow: active ? '0 0 12px rgba(0,212,255,0.2)' : 'none',
                transition: 'all 0.25s',
              }}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Auth area */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Online status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginRight: 8 }}>
          <div style={{
            width: 6, height: 6, borderRadius: '50%',
            background: '#00ff88',
            boxShadow: '0 0 8px #00ff88',
            animation: 'pulse 2s infinite',
          }} />
          <span style={{ fontFamily: '"Share Tech Mono"', fontSize: '0.7rem', color: 'rgba(205,214,244,0.4)' }}>
            ONLINE
          </span>
        </div>

        {user ? (
          <>
            <div style={{
              width: 30, height: 30, borderRadius: '50%',
              background: 'linear-gradient(135deg, #00d4ff, #a855f7)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: '"Orbitron"', fontSize: '0.7rem', fontWeight: 700, color: '#fff',
            }}>
              {user.username?.[0]?.toUpperCase() || 'U'}
            </div>
            <span style={{ fontFamily: '"Share Tech Mono"', fontSize: '0.78rem', color: 'rgba(205,214,244,0.6)' }}>
              {user.username}
            </span>
            <button
              onClick={logout}
              style={{
                padding: '0.25rem 0.7rem',
                background: 'transparent',
                border: '1px solid rgba(255,51,102,0.35)',
                borderRadius: 3,
                fontFamily: '"Share Tech Mono"',
                fontSize: '0.68rem',
                color: 'rgba(255,51,102,0.7)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              LOGOUT
            </button>
          </>
        ) : (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => onOpenAuth('signup')}
              style={{
                padding: '0.4rem 1.1rem',
                border: '1px solid rgba(0,212,255,0.4)',
                borderRadius: 4,
                fontFamily: '"Rajdhani", sans-serif',
                fontSize: '0.82rem',
                fontWeight: 600,
                letterSpacing: '1px',
                cursor: 'pointer',
                textTransform: 'uppercase',
                background: 'rgba(0,212,255,0.08)',
                color: '#00d4ff',
                transition: 'all 0.25s',
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(0,212,255,0.15)'
                e.target.style.borderColor = '#00d4ff'
                e.target.style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(0,212,255,0.08)'
                e.target.style.borderColor = 'rgba(0,212,255,0.4)'
                e.target.style.transform = 'translateY(0px)'
              }}
            >
              Sign Up
            </button>
            <button
              onClick={() => onOpenAuth('login')}
              style={{
                padding: '0.4rem 1.1rem',
                border: '1px solid rgba(168,85,247,0.4)',
                borderRadius: 4,
                fontFamily: '"Rajdhani", sans-serif',
                fontSize: '0.82rem',
                fontWeight: 600,
                letterSpacing: '1px',
                cursor: 'pointer',
                textTransform: 'uppercase',
                background: 'rgba(168,85,247,0.08)',
                color: '#a855f7',
                transition: 'all 0.25s',
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(168,85,247,0.15)'
                e.target.style.borderColor = '#a855f7'
                e.target.style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(168,85,247,0.08)'
                e.target.style.borderColor = 'rgba(168,85,247,0.4)'
                e.target.style.transform = 'translateY(0px)'
              }}
            >
              Login
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse {
          0%,100% { opacity:1; box-shadow:0 0 8px #00ff88; }
          50% { opacity:0.5; box-shadow:0 0 3px #00ff88; }
        }
      `}</style>
    </nav>
  )
}
