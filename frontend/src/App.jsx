import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'

import Navbar from './components/Navbar.jsx'
import CustomCursor from './components/CustomCursor.jsx'
import ThreeBackground from './components/ThreeBackground.jsx'
import Toast from './components/Toast.jsx'

import LandingPage from './pages/LandingPage.jsx'
import ScannerPage from './pages/ScannerPage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import AuthModal from './components/AuthModal.jsx'

import { AuthContext } from './hooks/useAuth.js'
import { ToastContext } from './hooks/useToast.js'

export default function App() {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('usp_user')
    return stored ? JSON.parse(stored) : null
  })
  const [authOpen, setAuthOpen] = useState(false)
  const [authTab, setAuthTab] = useState('login')
  const [toast, setToast] = useState(null)

  // Persist user
  useEffect(() => {
    if (user) localStorage.setItem('usp_user', JSON.stringify(user))
    else localStorage.removeItem('usp_user')
  }, [user])

  const showToast = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() })
  }

  const logout = () => {
    setUser(null)
    showToast('Session terminated.', 'warn')
  }

  const openAuth = (tab = 'login') => {
    setAuthTab(tab)
    setAuthOpen(true)
  }

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>
      <ToastContext.Provider value={{ showToast }}>
        <BrowserRouter>
          {/* Three.js animated background */}
          <ThreeBackground />

          {/* Custom cursor */}
          <CustomCursor />

          {/* Navigation */}
          <Navbar onOpenAuth={openAuth} />

          {/* Auth modal */}
          <AnimatePresence>
            {authOpen && (
              <AuthModal onClose={() => setAuthOpen(false)} defaultTab={authTab} />
            )}
          </AnimatePresence>

          {/* Toast notifications */}
          <AnimatePresence>
            {toast && (
              <Toast
                key={toast.id}
                message={toast.message}
                type={toast.type}
                onDone={() => setToast(null)}
              />
            )}
          </AnimatePresence>

          {/* Page routes */}
          <main style={{ position: 'relative', zIndex: 1, minHeight: 'calc(100vh - 70px)' }}>
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/scan" element={<ScannerPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AnimatePresence>
          </main>
        </BrowserRouter>
      </ToastContext.Provider>
    </AuthContext.Provider>
  )
}
