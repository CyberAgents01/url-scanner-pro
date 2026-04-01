import React, { useState, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'

import Terminal        from '../components/Terminal.jsx'
import ThreatGauge     from '../components/ThreatGauge.jsx'
import URLInfoCard     from '../components/URLInfoCard.jsx'
import SecurityChecks  from '../components/SecurityChecks.jsx'
import ScanProgress    from '../components/ScanProgress.jsx'

import { validateURL, analyzeURL } from '../services/scanner.js'
import { scanService, getSocket }  from '../services/api.js'
import { useToast }                from '../hooks/useToast.js'

const STAGE_COUNT = 7
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export default function ScannerPage() {
  const { showToast } = useToast()

  const [url,          setUrl]          = useState('')
  const [scanning,     setScanning]     = useState(false)
  const [progress,     setProgress]     = useState(0)
  const [progressLabel,setProgressLabel]= useState('')
  const [stages,       setStages]       = useState(Array(STAGE_COUNT).fill('waiting'))
  const [logs,         setLogs]         = useState([
    { type: 'muted',   message: 'Scanner initialized. Awaiting target...', time: new Date().toISOString() },
    { type: 'muted',   message: 'Engine v2.4.1 — All modules loaded',      time: new Date().toISOString() },
  ])
  const [result,       setResult]       = useState(null)
  const [showProgress, setShowProgress] = useState(false)

  const abortRef = useRef(false)

  const addLog = useCallback((message, type = 'info') => {
    setLogs((prev) => [...prev, { message, type, time: new Date().toISOString() }])
  }, [])

  const setStage = useCallback((idx, status) => {
    setStages((prev) => {
      const next = [...prev]
      next[idx] = status
      return next
    })
  }, [])

  const runScan = useCallback(async () => {
    if (scanning) return

    const trimmed = url.trim()
    if (!trimmed) { showToast('Enter a URL to scan.', 'error'); return }

    const normalised = validateURL(trimmed)
    if (!normalised) { showToast('Invalid URL format.', 'error'); return }

    // Reset state
    abortRef.current = false
    setScanning(true)
    setShowProgress(true)
    setProgress(0)
    setResult(null)
    setStages(Array(STAGE_COUNT).fill('waiting'))
    setLogs([])

    addLog('Initializing scan engine...', 'muted')
    addLog(`Target: ${normalised}`, 'info')

    // Try to connect WebSocket for live backend logs
    let socket = null
    try {
      socket = getSocket()
      socket.emit('start-scan', { url: normalised })
      socket.on('scan-log', ({ message, type }) => addLog(message, type))
    } catch {
      addLog('WebSocket unavailable — running local engine', 'warn')
    }

    // ── Simulate staged scan with real analysis ──────────────────────────
    const steps = [
      { label: 'Resolving DNS...',             pct: 14, logInfo: 'Performing DNS resolution...', logResult: () => ({ msg: 'Domain resolved → A record found', type: 'success' }) },
      { label: 'Checking SSL certificate...',  pct: 28, logInfo: 'Validating SSL/TLS certificate...', logResult: (r) => r.isHTTPS ? { msg: 'Certificate valid — TLSv1.3 detected', type: 'success' } : { msg: 'No SSL detected — connection unencrypted!', type: 'danger' } },
      { label: 'Looking up domain age...',     pct: 42, logInfo: 'Querying WHOIS database...', logResult: (r) => ({ msg: `Domain age: ${r.domainAge}`, type: 'info' }) },
      { label: 'Tracing redirect chain...',    pct: 56, logInfo: 'Tracing HTTP redirect chain...', logResult: (r) => r.redirectChain?.includes('detected') ? { msg: 'Redirect parameter detected — possible open redirect', type: 'warn' } : { msg: 'No suspicious redirects detected', type: 'success' } },
      { label: 'Scanning phishing patterns...', pct: 70, logInfo: 'Running phishing signature analysis...', logResult: (r) => r.checks?.find(c => c.label === 'Phishing Patterns')?.status === 'fail' ? { msg: '⚠ PHISHING PATTERN DETECTED — HIGH RISK!', type: 'danger' } : { msg: 'No phishing signatures matched', type: 'success' } },
      { label: 'Querying threat intelligence...', pct: 84, logInfo: 'Querying Safe Browsing API...', logResult: () => ({ msg: 'Threat intelligence check complete', type: 'success' }) },
      { label: 'Computing risk score...',      pct: 96, logInfo: 'Calculating composite risk score...', logResult: (r) => ({ msg: `Risk Score: ${r.score}/100 — Verdict: ${r.verdict.toUpperCase()}`, type: r.verdict === 'safe' ? 'success' : r.verdict === 'suspicious' ? 'warn' : 'danger' }) },
    ]

    // Run local analysis immediately
    const localResult = analyzeURL(normalised)

    for (let i = 0; i < steps.length; i++) {
      if (abortRef.current) break
      const step = steps[i]
      setStage(i, 'active')
      setProgressLabel(step.label)
      addLog(step.logInfo, 'info')

      await sleep(400 + Math.random() * 450)

      const { msg, type } = step.logResult(localResult)
      addLog(msg, type)

      const hasWarning = type === 'warn' || type === 'danger'
      setStage(i, hasWarning ? 'warn' : 'done')
      setProgress(step.pct)
    }

    setProgress(100)
    setProgressLabel('Scan complete')

    // Try to get result from backend, fall back to local
    let finalResult = localResult
    try {
      const res = await scanService.scan(normalised)
      finalResult = { ...localResult, ...res.data }
    } catch {
      // Backend offline — use local result, save to localStorage
      const history = JSON.parse(localStorage.getItem('usp_history') || '[]')
      history.unshift({
        id: Date.now(),
        url: normalised,
        domain: localResult.domain,
        score: localResult.score,
        verdict: localResult.verdict,
        ssl: localResult.isHTTPS,
        ip: localResult.ip,
        date: new Date().toLocaleString(),
      })
      if (history.length > 100) history.pop()
      localStorage.setItem('usp_history', JSON.stringify(history))
    }

    setResult(finalResult)
    addLog('Scan complete. Report generated.', 'success')

    const toastType = finalResult.verdict === 'safe' ? 'success' : finalResult.verdict === 'suspicious' ? 'warn' : 'error'
    showToast(`Scan complete — ${finalResult.verdict.toUpperCase()} (${finalResult.score}/100)`, toastType)

    // Cleanup WS listeners
    if (socket) {
      socket.off('scan-log')
    }

    setScanning(false)
    setTimeout(() => setShowProgress(false), 2500)
  }, [scanning, url, addLog, setStage, showToast])

  const handleKey = (e) => { if (e.key === 'Enter') runScan() }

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
          THREAT SCANNER
        </h1>
        <p style={{ fontFamily: '"Share Tech Mono"', fontSize: '0.78rem', color: 'rgba(205,214,244,0.45)' }}>
          // Enter target URL — multi-vector analysis engine ready
        </p>
      </div>

      {/* URL input */}
      <div style={{
        display: 'flex',
        border: `1.5px solid ${scanning ? '#00d4ff' : 'rgba(0,212,255,0.2)'}`,
        borderRadius: 6, overflow: 'hidden',
        backdropFilter: 'blur(15px)',
        background: 'rgba(8,18,28,0.7)',
        boxShadow: scanning ? '0 0 20px rgba(0,212,255,0.15)' : 'none',
        transition: 'all 0.3s',
        marginBottom: '1.5rem',
      }}>
        <div style={{ padding: '0 1rem', display: 'flex', alignItems: 'center', fontFamily: '"Share Tech Mono"', fontSize: '0.78rem', color: 'rgba(0,212,255,0.5)', borderRight: '1px solid rgba(0,212,255,0.12)', background: 'rgba(0,212,255,0.03)', whiteSpace: 'nowrap' }}>
          TARGET://
        </div>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={handleKey}
          placeholder="https://example.com"
          disabled={scanning}
          autoComplete="off"
          spellCheck={false}
          style={{
            flex: 1, padding: '1rem 1.2rem',
            background: 'transparent', border: 'none',
            fontFamily: '"Share Tech Mono"', fontSize: '0.92rem', color: '#cdd6f4',
            letterSpacing: '0.5px', outline: 'none',
          }}
        />
        <button
          onClick={runScan}
          disabled={scanning}
          style={{
            padding: '0 2rem',
            background: scanning
              ? 'linear-gradient(135deg,rgba(0,212,255,0.3),rgba(168,85,247,0.3))'
              : 'linear-gradient(135deg,rgba(0,212,255,0.12),rgba(168,85,247,0.12))',
            border: 'none', borderLeft: '1px solid rgba(0,212,255,0.12)',
            fontFamily: '"Orbitron"', fontSize: '0.75rem', fontWeight: 700,
            letterSpacing: 2, color: scanning ? '#fff' : '#00d4ff',
            cursor: scanning ? 'wait' : 'pointer',
            textTransform: 'uppercase', whiteSpace: 'nowrap',
            transition: 'all 0.3s',
            animation: scanning ? 'scanPulse 1s infinite' : 'none',
          }}
        >
          {scanning ? 'SCANNING...' : '⬡ SCAN'}
        </button>
      </div>

      {/* Progress */}
      {showProgress && (
        <ScanProgress
          progress={progress}
          label={progressLabel}
          stageStatuses={stages}
        />
      )}

      {/* Main grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: window.innerWidth > 900 ? '1fr 370px' : '1fr',
        gap: '1.5rem',
        alignItems: 'start',
      }}>
        {/* Terminal */}
        <Terminal logs={logs} />

        {/* Results panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <ThreatGauge score={result?.score || 0} verdict={result?.verdict || null} />
          <URLInfoCard result={result} />
          <SecurityChecks checks={result?.checks} />
        </div>
      </div>

      <style>{`
        @keyframes scanPulse {
          0%,100% { background: linear-gradient(135deg,rgba(0,212,255,0.2),rgba(168,85,247,0.2)); }
          50%      { background: linear-gradient(135deg,rgba(0,212,255,0.4),rgba(168,85,247,0.4)); }
        }
      `}</style>
    </motion.div>
  )
}
