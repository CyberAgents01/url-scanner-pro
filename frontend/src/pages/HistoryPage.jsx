import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { scanService } from '../services/api.js'
import { useToast }    from '../hooks/useToast.js'

const BADGE = {
  safe:       { bg: 'rgba(0,255,136,0.1)',  border: 'rgba(0,255,136,0.35)',  color: '#00ff88' },
  suspicious: { bg: 'rgba(255,204,0,0.1)',  border: 'rgba(255,204,0,0.35)',  color: '#ffcc00' },
  dangerous:  { bg: 'rgba(255,51,102,0.1)', border: 'rgba(255,51,102,0.35)', color: '#ff3366' },
}

export default function HistoryPage() {
  const navigate      = useNavigate()
  const { showToast } = useToast()

  const [records,   setRecords]   = useState([])
  const [search,    setSearch]    = useState('')
  const [filter,    setFilter]    = useState('all')
  const [loading,   setLoading]   = useState(false)

  const loadHistory = useCallback(async () => {
    setLoading(true)
    try {
      const res = await scanService.getHistory()
      setRecords(res.data.scans || [])
    } catch {
      // Fallback to localStorage if backend is offline
      const local = JSON.parse(localStorage.getItem('usp_history') || '[]')
      setRecords(local)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadHistory() }, [loadHistory])

  const filtered = records.filter((r) => {
    if (filter !== 'all' && r.verdict !== filter) return false
    if (search && !r.url?.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const clearAll = async () => {
    try {
      await scanService.clearHistory()
    } catch {
      localStorage.removeItem('usp_history')
    }
    setRecords([])
    showToast('Scan history cleared.', 'warn')
  }

  const loadIntoScanner = (rec) => {
    navigate('/scan', { state: { url: rec.url } })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      style={{ padding: '2rem 2.5rem', maxWidth: 1200, margin: '0 auto', width: '100%' }}
    >
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: '"Orbitron"', fontSize: '1.35rem', fontWeight: 700, color: '#cdd6f4', letterSpacing: 2, marginBottom: 4 }}>
          SCAN HISTORY
        </h1>
        <p style={{ fontFamily: '"Share Tech Mono"', fontSize: '0.78rem', color: 'rgba(205,214,244,0.45)' }}>
          // Persistent threat intelligence database — {records.length} records stored
        </p>
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Search URLs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: 1, minWidth: 200,
            padding: '0.6rem 1rem',
            background: 'rgba(8,18,28,0.7)',
            border: '1px solid rgba(0,212,255,0.15)',
            borderRadius: 4,
            fontFamily: '"Share Tech Mono"', fontSize: '0.8rem', color: '#cdd6f4',
            outline: 'none', transition: 'border-color 0.2s',
          }}
          onFocus={(e) => (e.target.style.borderColor = '#00d4ff')}
          onBlur={(e)  => (e.target.style.borderColor = 'rgba(0,212,255,0.15)')}
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{
            padding: '0.6rem 1rem',
            background: 'rgba(8,18,28,0.85)',
            border: '1px solid rgba(0,212,255,0.15)',
            borderRadius: 4,
            fontFamily: '"Share Tech Mono"', fontSize: '0.8rem', color: '#cdd6f4',
            outline: 'none', cursor: 'pointer',
          }}
        >
          <option value="all">All Verdicts</option>
          <option value="safe">Safe</option>
          <option value="suspicious">Suspicious</option>
          <option value="dangerous">Dangerous</option>
        </select>

        <span style={{ fontFamily: '"Share Tech Mono"', fontSize: '0.75rem', color: 'rgba(205,214,244,0.4)' }}>
          {filtered.length} record{filtered.length !== 1 ? 's' : ''}
        </span>

        {records.length > 0 && (
          <button
            onClick={clearAll}
            style={{
              padding: '0.55rem 1.1rem',
              background: 'rgba(255,51,102,0.08)',
              border: '1px solid rgba(255,51,102,0.35)',
              borderRadius: 4,
              fontFamily: '"Rajdhani"', fontSize: '0.8rem', fontWeight: 600,
              letterSpacing: 1, color: '#ff3366',
              cursor: 'pointer', textTransform: 'uppercase',
              transition: 'all 0.2s',
            }}
          >
            Clear All
          </button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', fontFamily: '"Share Tech Mono"', fontSize: '0.85rem', color: 'rgba(0,212,255,0.5)' }}>
          Loading scan records...
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', fontFamily: '"Share Tech Mono"', fontSize: '0.82rem', color: 'rgba(205,214,244,0.3)' }}>
          {records.length === 0 ? 'No scans yet. Run your first scan!' : 'No results match your filter.'}
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%', borderCollapse: 'collapse',
            background: 'rgba(8,18,28,0.7)',
            border: '1px solid rgba(0,212,255,0.12)',
            borderRadius: 8, overflow: 'hidden',
          }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.25)' }}>
                {['#', 'URL', 'Domain', 'Score', 'SSL', 'IP Address', 'Verdict', 'Scanned'].map((h) => (
                  <th key={h} style={{ padding: '0.85rem 1rem', textAlign: 'left', fontFamily: '"Share Tech Mono"', fontSize: '0.67rem', color: 'rgba(0,212,255,0.55)', letterSpacing: '1.5px', textTransform: 'uppercase', borderBottom: '1px solid rgba(0,212,255,0.12)', whiteSpace: 'nowrap' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((rec, i) => {
                const b = BADGE[rec.verdict] || BADGE.safe
                const scoreColor = rec.score < 30 ? '#00ff88' : rec.score < 65 ? '#ffcc00' : '#ff3366'
                return (
                  <motion.tr
                    key={rec.id || i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => loadIntoScanner(rec)}
                    style={{ cursor: 'pointer', transition: 'background 0.2s' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(0,212,255,0.04)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '0.8rem 1rem', fontFamily: '"Share Tech Mono"', fontSize: '0.7rem', color: 'rgba(205,214,244,0.3)', borderBottom: '1px solid rgba(0,212,255,0.05)' }}>{i + 1}</td>
                    <td style={{ padding: '0.8rem 1rem', fontFamily: '"Share Tech Mono"', fontSize: '0.75rem', color: '#00d4ff', maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', borderBottom: '1px solid rgba(0,212,255,0.05)' }}>{rec.url}</td>
                    <td style={{ padding: '0.8rem 1rem', fontFamily: '"Share Tech Mono"', fontSize: '0.75rem', color: '#00d4ff', borderBottom: '1px solid rgba(0,212,255,0.05)' }}>{rec.domain}</td>
                    <td style={{ padding: '0.8rem 1rem', fontFamily: '"Orbitron"', fontWeight: 700, fontSize: '0.9rem', color: scoreColor, borderBottom: '1px solid rgba(0,212,255,0.05)' }}>{rec.score}</td>
                    <td style={{ padding: '0.8rem 1rem', fontFamily: '"Share Tech Mono"', fontSize: '0.72rem', color: rec.ssl ? '#00ff88' : '#ff3366', borderBottom: '1px solid rgba(0,212,255,0.05)' }}>{rec.ssl ? '✓ HTTPS' : '✗ HTTP'}</td>
                    <td style={{ padding: '0.8rem 1rem', fontFamily: '"Share Tech Mono"', fontSize: '0.7rem', color: 'rgba(205,214,244,0.4)', borderBottom: '1px solid rgba(0,212,255,0.05)' }}>{rec.ip}</td>
                    <td style={{ padding: '0.8rem 1rem', borderBottom: '1px solid rgba(0,212,255,0.05)' }}>
                      <span style={{ padding: '0.2rem 0.55rem', borderRadius: 3, fontFamily: '"Share Tech Mono"', fontSize: '0.65rem', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', background: b.bg, border: `1px solid ${b.border}`, color: b.color }}>
                        {rec.verdict}
                      </span>
                    </td>
                    <td style={{ padding: '0.8rem 1rem', fontFamily: '"Share Tech Mono"', fontSize: '0.68rem', color: 'rgba(205,214,244,0.35)', whiteSpace: 'nowrap', borderBottom: '1px solid rgba(0,212,255,0.05)' }}>{rec.date || rec.scannedAt}</td>
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  )
}
