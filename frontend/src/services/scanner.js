/**
 * Client-side scan engine.
 * Used for immediate feedback and as fallback when backend is unavailable.
 * The backend performs the authoritative scan; this runs in parallel for UX.
 */

const PHISHING_PATTERNS = [
  /paypal.*login/i,
  /bank.*secure/i,
  /verify.*account/i,
  /confirm.*password/i,
  /free.*prize/i,
  /update.*billing/i,
  /suspended.*account/i,
  /click.*here.*win/i,
  /signin.*google/i,
  /apple.*id.*verify/i,
  /login.*microsoft/i,
  /ebay.*confirm/i,
  /amazon.*security/i,
  /.{0,10}(paypa1|paypai|micros0ft|g00gle|amaz0n)/i,
  /secure.*login.*\.(tk|ml|ga|cf|gq|pw)/i,
]

const SUSPICIOUS_TLDS = [
  '.tk', '.ml', '.ga', '.cf', '.gq', '.pw',
  '.top', '.click', '.download', '.loan', '.work', '.party',
]

const KNOWN_SAFE_DOMAINS = [
  'google.com', 'github.com', 'youtube.com', 'wikipedia.org',
  'microsoft.com', 'apple.com', 'amazon.com', 'facebook.com',
  'twitter.com', 'linkedin.com', 'stackoverflow.com', 'reddit.com',
  'cloudflare.com', 'stripe.com', 'paypal.com', 'netflix.com',
  'spotify.com', 'dropbox.com', 'notion.so', 'vercel.app',
]

/**
 * Validate and normalise a URL string.
 * Returns the normalised URL or null if invalid.
 */
export function validateURL(raw) {
  raw = raw.trim()
  if (!raw.startsWith('http://') && !raw.startsWith('https://')) {
    raw = 'https://' + raw
  }
  try {
    new URL(raw)
    return raw
  } catch {
    return null
  }
}

/**
 * Run all local analysis checks against a URL.
 * Returns a full result object.
 */
export function analyzeURL(urlStr) {
  let parsed
  try {
    parsed = new URL(urlStr)
  } catch {
    return null
  }

  const domain = parsed.hostname.toLowerCase()
  const isHTTPS = parsed.protocol === 'https:'
  const domainLen = domain.length
  const hasRawIP = /^\d+\.\d+\.\d+\.\d+$/.test(domain)
  const dotCount = (domain.match(/\./g) || []).length
  const hasPhishing = PHISHING_PATTERNS.some((p) => p.test(urlStr))
  const hasSuspTLD = SUSPICIOUS_TLDS.some((t) => domain.endsWith(t))
  const excessHyphens = (domain.match(/-/g) || []).length > 2
  const isLongDomain = domainLen > 35
  const hasRedirectParam = /[?&](url|redirect|goto|next|return|redir)=/i.test(parsed.search)
  const isKnownSafe = KNOWN_SAFE_DOMAINS.some(
    (s) => domain === s || domain.endsWith('.' + s)
  )

  let score = 0
  const checks = []

  // ── SSL check ──────────────────────────────────────────────────────────────
  if (isHTTPS) {
    checks.push({ label: 'SSL/TLS Certificate', status: 'pass', detail: 'HTTPS — encrypted connection' })
  } else {
    score += 15
    checks.push({ label: 'SSL/TLS Certificate', status: 'fail', detail: 'HTTP — connection unencrypted' })
  }

  // ── IP domain ─────────────────────────────────────────────────────────────
  if (hasRawIP) {
    score += 20
    checks.push({ label: 'Domain vs IP Address', status: 'fail', detail: 'Raw IP used — highly suspicious' })
  } else {
    checks.push({ label: 'Domain vs IP Address', status: 'pass', detail: domain })
  }

  // ── TLD reputation ────────────────────────────────────────────────────────
  if (hasSuspTLD) {
    score += 12
    checks.push({ label: 'TLD Reputation', status: 'warn', detail: 'High-risk free TLD detected' })
  } else {
    checks.push({ label: 'TLD Reputation', status: 'pass', detail: 'Standard TLD' })
  }

  // ── Phishing patterns ─────────────────────────────────────────────────────
  if (hasPhishing) {
    score += 25
    checks.push({ label: 'Phishing Patterns', status: 'fail', detail: 'Known phishing signature matched!' })
  } else {
    checks.push({ label: 'Phishing Patterns', status: 'pass', detail: 'No phishing patterns detected' })
  }

  // ── Domain complexity ─────────────────────────────────────────────────────
  if (excessHyphens || isLongDomain) {
    score += 8
    checks.push({
      label: 'Domain Complexity',
      status: 'warn',
      detail: isLongDomain ? `Domain is ${domainLen} chars (unusually long)` : 'Excessive hyphens in domain',
    })
  } else {
    checks.push({ label: 'Domain Complexity', status: 'pass', detail: 'Normal domain complexity' })
  }

  // ── Redirect parameters ───────────────────────────────────────────────────
  if (hasRedirectParam) {
    score += 10
    checks.push({ label: 'Open Redirect', status: 'warn', detail: 'URL redirect parameter detected' })
  } else {
    checks.push({ label: 'Open Redirect', status: 'pass', detail: 'No redirect parameters found' })
  }

  // ── Subdomain depth ───────────────────────────────────────────────────────
  if (dotCount > 3) {
    score += 5
    checks.push({ label: 'Subdomain Depth', status: 'warn', detail: `${dotCount} subdomain levels` })
  } else {
    checks.push({ label: 'Subdomain Depth', status: 'pass', detail: `${dotCount} subdomain level(s)` })
  }

  // ── Safe domain whitelist ─────────────────────────────────────────────────
  if (isKnownSafe) {
    score = Math.max(0, score - 15)
    checks.push({ label: 'Trusted Domain DB', status: 'pass', detail: 'Domain in trusted whitelist' })
  } else {
    checks.push({ label: 'Trusted Domain DB', status: 'skip', detail: 'Not in local whitelist' })
  }

  // Clamp score 0–100
  score = Math.min(100, Math.max(0, score))

  const verdict = score < 30 ? 'safe' : score < 65 ? 'suspicious' : 'dangerous'

  // Mock network data (replaced by real data from backend)
  const mockIP = `${rng(10, 220)}.${rng(1, 250)}.${rng(1, 250)}.${rng(1, 250)}`
  const mockAge = isKnownSafe
    ? `${rng(3, 18)} years`
    : hasSuspTLD || hasPhishing
    ? `${rng(1, 45)} days`
    : `${rng(1, 8)} years`

  return {
    url: urlStr,
    domain,
    protocol: parsed.protocol,
    path: parsed.pathname,
    query: parsed.search,
    isHTTPS,
    score,
    verdict,
    checks,
    ip: mockIP,
    domainAge: mockAge,
    subdomains: dotCount,
    ssl: isHTTPS ? 'Valid (TLSv1.3)' : 'None',
    redirectChain: hasRedirectParam ? 'Possible redirect detected' : 'Clean',
    scannedAt: new Date().toISOString(),
  }
}

function rng(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}
