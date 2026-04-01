# ⬡ URL Scanner Pro

> Enterprise-grade URL threat intelligence platform — React + Node.js + MongoDB + WebSockets

![Cyberpunk dark theme UI with animated particle background, real-time terminal logs, and threat gauge]

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔐 SSL/TLS Analysis | HTTPS detection, certificate validation |
| 🧬 Phishing Detection | 17+ regex patterns, typosquatting detection |
| 🌐 Domain Intelligence | Age lookup, subdomain depth, TLD reputation |
| ⚡ Real-time Logs | WebSocket-streamed terminal output during scan |
| 📊 Risk Scoring | Composite 0–100 score with animated gauge |
| 🛡️ Safe Browsing | Google Safe Browsing API v4 integration |
| 🗄️ Scan History | MongoDB persistence, search & filter |
| 🔒 Auth System | JWT login/signup with protected routes |
| 🚦 Rate Limiting | Per-IP scan throttle, global API limiter |
| 🎨 Cyberpunk UI | Three.js particles, GSAP, Framer Motion, glassmorphism |

---

## 🗂 Project Structure

```
url-scanner-pro/
├── frontend/                    # React + Vite + Tailwind
│   ├── src/
│   │   ├── components/
│   │   │   ├── ThreeBackground.jsx   # Three.js particle canvas
│   │   │   ├── CustomCursor.jsx      # Smooth lagging cursor
│   │   │   ├── Navbar.jsx
│   │   │   ├── AuthModal.jsx         # JWT login/signup
│   │   │   ├── Terminal.jsx          # Real-time log terminal
│   │   │   ├── ThreatGauge.jsx       # Animated semicircle gauge
│   │   │   ├── URLInfoCard.jsx       # Scan result details
│   │   │   ├── SecurityChecks.jsx    # Per-check pass/fail list
│   │   │   ├── ScanProgress.jsx      # Progress bar + stage pills
│   │   │   └── Toast.jsx             # Notifications
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx       # Hero + features
│   │   │   ├── ScannerPage.jsx       # Main dashboard
│   │   │   └── HistoryPage.jsx       # Scan history table
│   │   ├── services/
│   │   │   ├── api.js                # Axios + Socket.io client
│   │   │   └── scanner.js            # Client-side scan engine (fallback)
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   └── useToast.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/                     # Node.js + Express + MongoDB
│   ├── config/
│   │   └── database.js           # Mongoose connection
│   ├── models/
│   │   ├── User.js               # User schema (bcrypt hashed password)
│   │   └── Scan.js               # Scan result schema
│   ├── routes/
│   │   ├── auth.js               # POST /api/auth/login|register, GET /api/auth/me
│   │   └── scan.js               # POST /api/scan, GET /api/scan/history, etc.
│   ├── controllers/
│   │   ├── authController.js
│   │   └── scanController.js
│   ├── middleware/
│   │   ├── auth.js               # JWT protect + optionalAuth
│   │   ├── rateLimiter.js        # express-rate-limit configs
│   │   ├── validate.js           # express-validator error formatter
│   │   └── errorHandler.js       # Global error handler
│   ├── services/
│   │   ├── scanEngine.js         # Core multi-vector scan engine
│   │   └── socketService.js      # Socket.io event handlers
│   ├── server.js                 # Entry point
│   ├── .env.example
│   └── package.json
│
├── package.json                  # Root scripts (concurrently)
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** v18+ — [nodejs.org](https://nodejs.org)
- **MongoDB** v6+ — [mongodb.com](https://www.mongodb.com/try/download/community) *(or MongoDB Atlas free tier)*
- **npm** v9+

---

### 1. Clone / Extract

```bash
# If using git:
git clone https://github.com/yourname/url-scanner-pro.git
cd url-scanner-pro

# Or extract the ZIP and:
cd url-scanner-pro
```

### 2. Install all dependencies

```bash
npm install          # installs concurrently at root
npm run install:all  # installs frontend + backend dependencies
```

### 3. Configure the backend

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and set:

```env
# Required
MONGODB_URI=mongodb://127.0.0.1:27017/url_scanner_pro
JWT_SECRET=your_super_secret_key_here_min_32_chars

# Optional — get free key at https://developers.google.com/safe-browsing
GOOGLE_SAFE_BROWSING_API_KEY=your_key_here
```

### 4. Start MongoDB

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu / Debian
sudo systemctl start mongod

# Windows
net start MongoDB

# Or use MongoDB Atlas — paste the connection string into MONGODB_URI
```

### 5. Run the project

**Option A — Both servers together (recommended):**
```bash
# From the root url-scanner-pro/ directory
npm run dev
```

**Option B — Separately:**
```bash
# Terminal 1: backend
cd backend && npm run dev

# Terminal 2: frontend
cd frontend && npm run dev
```

### 6. Open in browser

```
http://localhost:5173
```

---

## 🌐 API Reference

All endpoints are prefixed `/api`.

### Auth

| Method | Endpoint | Auth | Body | Description |
|--------|----------|------|------|-------------|
| `POST` | `/auth/register` | ❌ | `{ username, password }` | Create account |
| `POST` | `/auth/login` | ❌ | `{ username, password }` | Get JWT token |
| `GET`  | `/auth/me` | ✅ | — | Get current user profile |

### Scan

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/scan` | Optional | Run a URL scan. Body: `{ url }` |
| `GET`  | `/scan/history` | ✅ | Get your scan history. Query: `page`, `limit`, `verdict` |
| `GET`  | `/scan/:id` | ✅ | Get a single scan result |
| `DELETE` | `/scan/history` | ✅ | Clear all your scan history |

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/health` | Server health check |

---

## ⚡ WebSocket Events

Connect to `ws://localhost:5000` with Socket.io.

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `start-scan` | `{ url: string }` | Initiate a real-time scan |

### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `scan-log` | `{ message, type, time }` | Live log line (info/warn/danger/success) |
| `scan-complete` | Full result object | Scan finished |
| `scan-error` | `{ message }` | Scan failed |

---

## 🔑 Google Safe Browsing Setup (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project → Enable **Safe Browsing API**
3. Create an API key under **Credentials**
4. Add it to `backend/.env`:
   ```env
   GOOGLE_SAFE_BROWSING_API_KEY=AIzaSy...
   ```

Without a key, the Safe Browsing check is skipped gracefully and the scan still works using the local engine.

---

## 🏗 Production Build

```bash
# Build the React frontend
npm run build

# The built files will be in frontend/dist/
# Serve them with Nginx, Vercel, or Express static middleware
```

To serve the frontend from the Express backend in production, add this to `backend/server.js`:

```js
const path = require('path')
app.use(express.static(path.join(__dirname, '../frontend/dist')))
app.get('*', (req, res) =>
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'))
)
```

---

## 🔒 Security Notes

- All passwords are **bcrypt-hashed** (cost factor 12)
- JWT tokens expire after 7 days
- Rate limiting: 100 req/15min (general), 20 scans/15min (scan endpoint)
- Input sanitized with `express-validator`
- `helmet` sets secure HTTP headers
- CORS restricted to `CLIENT_URL`

---

## 🛠 Troubleshooting

| Issue | Fix |
|-------|-----|
| MongoDB connection failed | Ensure `mongod` is running and `MONGODB_URI` is correct. The app still works without DB using localStorage. |
| Port 5173 in use | Change in `frontend/vite.config.js` → `server.port` |
| Port 5000 in use | Change `PORT` in `backend/.env` |
| CORS errors | Make sure `CLIENT_URL` in `backend/.env` matches your frontend URL |
| Fonts not loading | Check internet connection (Google Fonts CDN required) |

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend framework | React 18 + Vite |
| Styling | Tailwind CSS 3 |
| Animations | Framer Motion + GSAP |
| 3D Background | Three.js |
| HTTP client | Axios |
| Real-time | Socket.io |
| Backend | Node.js + Express 4 |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Validation | express-validator |
| Security | helmet, express-rate-limit |

---

## 📄 License

MIT — free to use, modify and distribute.
