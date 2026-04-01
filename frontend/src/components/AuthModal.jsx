import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../hooks/useAuth.js'
import { useToast } from '../hooks/useToast.js'
import { authService } from '../services/api.js'

export default function AuthModal({ onClose, defaultTab = 'login' }) {
  const { setUser } = useAuth()
  const { showToast } = useToast()

  const [tab, setTab]       = useState(defaultTab)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    setError('')
    if (!username.trim() || !password.trim()) {
      setError('All fields are required.')
      return
    }
    setLoading(true)
    try {
      let res
      if (tab === 'login') {
        res = await authService.login(username, password)
      } else {
        res = await authService.register(username, password)
      }
      const { token, user } = res.data
      localStorage.setItem('usp_token', token)
      setUser(user)
      showToast(`Access granted. Welcome, ${user.username}.`, 'success')
      onClose()
    } catch (err) {
      const msg = err.response?.data?.message || 'Authentication failed.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => { if (e.key === 'Enter') submit() }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.8)',
        backdropFilter: 'blur(10px)',
        zIndex: 200,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 420, maxWidth: '92vw',
          background: 'rgba(8,18,28,0.97)',
          border: '1px solid rgba(0,212,255,0.2)',
          borderRadius: 10,
          padding: '2.5rem',
          boxShadow: '0 0 80px rgba(0,212,255,0.1)',
        }}
      >
        {/* Logo */}
        <div style={{ fontFamily: '"Orbitron"', fontSize: '0.95rem', fontWeight: 700, color: '#00d4ff', textAlign: 'center', letterSpacing: 2, marginBottom: 4 }}>
          ⬡ URL SCANNER PRO
        </div>
        <div style={{ fontFamily: '"Share Tech Mono"', fontSize: '0.7rem', color: 'rgba(205,214,244,0.35)', textAlign: 'center', letterSpacing: 1, marginBottom: '1.8rem' }}>
          // SECURE AUTHENTICATION GATEWAY
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 4, overflow: 'hidden', marginBottom: '1.8rem' }}>
          {['login', 'signup'].map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setError('') }}
              style={{
                flex: 1, padding: '0.6rem',
                background: tab === t ? 'rgba(0,212,255,0.1)' : 'transparent',
                border: 'none',
                fontFamily: '"Rajdhani"', fontSize: '0.85rem', fontWeight: 600,
                letterSpacing: 1, textTransform: 'uppercase',
                color: tab === t ? '#00d4ff' : 'rgba(205,214,244,0.4)',
                cursor: 'pointer', transition: 'all 0.2s',
              }}
            >
              {t === 'login' ? 'Login' : 'Sign Up'}
            </button>
          ))}
        </div>

        {/* Fields */}
        {[
          { label: 'Username', value: username, setter: setUsername, type: 'text', placeholder: 'operator_01' },
          { label: 'Password', value: password, setter: setPassword, type: 'password', placeholder: '••••••••' },
        ].map(({ label, value, setter, type, placeholder }) => (
          <div key={label} style={{ marginBottom: '1.1rem' }}>
            <label style={{ display: 'block', fontFamily: '"Share Tech Mono"', fontSize: '0.68rem', color: 'rgba(205,214,244,0.45)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 }}>
              {label}
            </label>
            <input
              type={type}
              value={value}
              onChange={(e) => setter(e.target.value)}
              onKeyDown={handleKey}
              placeholder={placeholder}
              style={{
                width: '100%', padding: '0.8rem 1rem',
                background: 'rgba(0,0,0,0.3)',
                border: '1px solid rgba(0,212,255,0.15)',
                borderRadius: 4,
                fontFamily: '"Share Tech Mono"', fontSize: '0.85rem', color: '#cdd6f4',
                outline: 'none',
                transition: 'border-color 0.2s',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#00d4ff')}
              onBlur={(e) => (e.target.style.borderColor = 'rgba(0,212,255,0.15)')}
            />
          </div>
        ))}

        {/* Error */}
        {error && (
          <div style={{ fontFamily: '"Share Tech Mono"', fontSize: '0.72rem', color: '#ff3366', marginBottom: '0.8rem' }}>
            ⚠ {error}
          </div>
        )}

        {/* Submit */}
        <button
          onClick={submit}
          disabled={loading}
          style={{
            width: '100%', padding: '0.9rem',
            background: loading ? 'rgba(0,212,255,0.05)' : 'linear-gradient(135deg,rgba(0,212,255,0.18),rgba(168,85,247,0.18))',
            border: '1.5px solid #00d4ff',
            borderRadius: 4,
            fontFamily: '"Orbitron"', fontSize: '0.78rem', fontWeight: 700,
            letterSpacing: 2, color: '#00d4ff',
            cursor: loading ? 'wait' : 'pointer',
            textTransform: 'uppercase',
            transition: 'all 0.3s',
          }}
        >
          {loading ? '[ AUTHENTICATING... ]' : '⬡ AUTHENTICATE'}
        </button>
      </motion.div>
    </motion.div>
  )
}
