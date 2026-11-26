import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import LandingPage from './pages/LandingPage'
import GamePage from './pages/GamePage'
import ToolsPage from './pages/ToolsPage'
import PrivacyPage from './pages/PrivacyPage'
import DailyPage from './pages/DailyPage'
import LearnPage from './pages/LearnPage'
import { initPixel, trackPageView } from './lib/pixel'
import { captureUtmParams } from './lib/utm'
import { isSyncAvailable, restoreProgress, supabase, syncLocalProgress } from './lib/supabase'

// Renders nothing -- just runs the app-wide analytics setup once
// (UTM capture, Meta Pixel init) and fires a PageView on every
// client-side route change. Has to live inside BrowserRouter to read
// the current location.
function Analytics() {
  const location = useLocation()
  const isFirstRender = useRef(true)

  useEffect(() => {
    captureUtmParams()
    initPixel() // sends the first PageView itself
  }, [])

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    trackPageView()
  }, [location.pathname])

  useEffect(() => {
    if (!isSyncAvailable()) return undefined
    syncLocalProgress().catch(() => {})
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        restoreProgress().then(() => window.location.reload()).catch(() => {})
      }
      if (event === 'TOKEN_REFRESHED') syncLocalProgress().catch(() => {})
    })
    return () => data.subscription.unsubscribe()
  }, [])

  return null
}

// /challenge was a second, separate version of the room game. Ads and
// fixes now all go to /play, so old links land there instead, keeping
// their query string so UTM attribution survives the hop.
function ChallengeRedirect() {
  const { search } = useLocation()
  return <Navigate to={`/play${search}`} replace />
}

function App() {
  return (
    <BrowserRouter>
      <Analytics />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/play" element={<GamePage />} />
        <Route path="/daily" element={<DailyPage />} />
        <Route path="/learn" element={<LearnPage />} />
        <Route path="/challenge" element={<ChallengeRedirect />} />
        <Route path="/tools" element={<ToolsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
