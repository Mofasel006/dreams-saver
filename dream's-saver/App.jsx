import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { AnimatePresence, motion } from 'framer-motion'
import { Toaster } from 'react-hot-toast'

import { useAuthStore } from '@/store/authStore'
import Navbar from '@/components/layout/Navbar'
import AuthModal from '@/components/auth/AuthModal'
import NewDreamModal from '@/components/dream/NewDreamModal'
import ProtectedRoute from '@/components/auth/ProtectedRoute'

import LandingPage from '@/pages/LandingPage'
import DashboardPage from '@/pages/DashboardPage'
import DreamDetailPage from '@/pages/DreamDetailPage'
import UpgradePage from '@/pages/UpgradePage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

function PageTransition({ children }) {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

function AppContent() {
  const initialize = useAuthStore(s => s.initialize)
  const location = useLocation()

  useEffect(() => {
    initialize()
  }, [])

  return (
    <>
      {/* Starfield background */}
      <div className="star-bg" />

      <Navbar />

      <main style={{ minHeight: 'calc(100vh - 65px)', position: 'relative', zIndex: 1 }}>
        <PageTransition>
          <Routes location={location}>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dream/:id"
              element={
                <ProtectedRoute>
                  <DreamDetailPage />
                </ProtectedRoute>
              }
            />
            <Route path="/upgrade" element={<UpgradePage />} />
            <Route path="*" element={
              <div style={{ textAlign: 'center', padding: '80px 24px' }}>
                <h2 style={{ marginBottom: 16 }}>Page not found</h2>
                <a href="/" className="btn btn-primary">Go Home</a>
              </div>
            } />
          </Routes>
        </PageTransition>
      </main>

      {/* Global Modals */}
      <AuthModal />
      <NewDreamModal />

      {/* Toast notifications */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1a1438',
            color: '#fff',
            border: '1px solid rgba(108,99,255,0.2)',
            borderRadius: '12px',
            fontSize: '0.88rem',
            fontFamily: 'Nunito, sans-serif',
          },
          success: {
            iconTheme: { primary: '#5EEAD4', secondary: '#1a1438' },
          },
          error: {
            iconTheme: { primary: '#F87171', secondary: '#1a1438' },
          },
        }}
      />
    </>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
