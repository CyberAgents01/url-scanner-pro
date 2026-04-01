import axios from 'axios'
import { io } from 'socket.io-client'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// ── Axios instance ──────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  timeout: 30000,
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('usp_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('usp_token')
      localStorage.removeItem('usp_user')
      window.location.href = '/'
    }
    return Promise.reject(err)
  }
)

// ── Auth ────────────────────────────────────────────────────────────────────
export const authService = {
  login: (username, password) =>
    api.post('/auth/login', { username, password }),

  register: (username, password) =>
    api.post('/auth/register', { username, password }),

  getProfile: () => api.get('/auth/me'),
}

// ── Scanner ─────────────────────────────────────────────────────────────────
export const scanService = {
  /**
   * Run a full URL scan via REST API.
   * Returns the complete scan result object.
   */
  scan: (url) => api.post('/scan', { url }),

  /**
   * Fetch scan history for the authenticated user.
   */
  getHistory: (params = {}) => api.get('/scan/history', { params }),

  /**
   * Get a single scan result by ID.
   */
  getScan: (id) => api.get(`/scan/${id}`),

  /**
   * Delete all scan history for the current user.
   */
  clearHistory: () => api.delete('/scan/history'),
}

// ── WebSocket ────────────────────────────────────────────────────────────────
let socket = null

export function getSocket() {
  if (!socket) {
    socket = io(BASE_URL, {
      auth: { token: localStorage.getItem('usp_token') },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })

    socket.on('connect', () => {
      console.log('[WS] Connected:', socket.id)
    })

    socket.on('connect_error', (err) => {
      console.warn('[WS] Connection error:', err.message)
    })
  }
  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

export default api
