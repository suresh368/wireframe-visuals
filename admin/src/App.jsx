import { useState, useEffect } from 'react'
import Topbar from './components/Topbar'
import Dashboard from './components/Dashboard'
import Applications from './components/Applications'
import Meetings from './components/Meetings'
import LoginPage from './components/LoginPage'
import { storeAuth, getToken, getUser, clearAuth, verifyToken, authFetch } from './utils/auth'

/* ── Auth states ─────────────────────────────────────────────────────────── */
// 'checking'  — verifying token on mount
// 'login'     — no valid token, show login page
// 'dashboard' — authenticated, show dashboard

export default function App() {
  const [authState, setAuthState] = useState('checking')
  const [authError, setAuthError] = useState(null)     // error type from OAuth callback
  const [authEmail, setAuthEmail] = useState(null)     // unauthorized email
  const [user, setUser]           = useState(null)

  const [activeTab, setActiveTab]         = useState('dashboard')
  const [applications, setApplications]   = useState([])
  const [loading, setLoading]             = useState(true)
  const [error, setError]                 = useState(null)

  const [meetings, setMeetings]           = useState([])
  const [meetingsLoading, setMeetingsLoading] = useState(true)
  const [meetingsError, setMeetingsError] = useState(null)

  const [autoRefresh, setAutoRefresh] = useState(true) // Default to on so user is "notified" automatically

  /* ── On mount: handle OAuth callback or verify existing token ──────────── */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token      = params.get('token')
    const authErr    = params.get('auth_error')
    const email      = params.get('email')

    // Clean URL immediately (remove token/error from address bar)
    if (token || authErr) {
      window.history.replaceState({}, '', window.location.pathname)
    }

    if (authErr) {
      // OAuth returned an error (e.g. unauthorised email)
      setAuthError(authErr)
      if (email) setAuthEmail(email)
      setAuthState('login')
      return
    }

    if (token) {
      // Fresh login — verify the token, then store & proceed
      handleNewToken(token)
      return
    }

    // No incoming token — check if we already have one stored
    const existing = getToken()
    if (!existing) {
      setAuthState('login')
      return
    }

    // Verify stored token with backend
    verifyStoredToken()
  }, [])

  /* ── Background Auto-Refresh ── */
  useEffect(() => {
    if (!autoRefresh || authState !== 'dashboard') return
    const interval = setInterval(() => {
      fetchApplications(true) // quiet fetch
      fetchMeetings(true)
    }, 30000)
    return () => clearInterval(interval)
  }, [autoRefresh, authState])

  /* ── Verify a brand-new token from OAuth callback ─────────────────────── */
  async function handleNewToken(token) {
    try {
      const res = await fetch(`http://localhost:8000/auth/me?token=${encodeURIComponent(token)}`)
      if (!res.ok) throw new Error('invalid')
      const userData = await res.json()
      storeAuth(token, userData)
      setUser(userData)
      setAuthState('dashboard')
      fetchApplications()
      fetchMeetings()
    } catch {
      setAuthError('token_invalid')
      setAuthState('login')
    }
  }

  /* ── Verify an existing token from sessionStorage ────────────────────────── */
  async function verifyStoredToken() {
    const userData = await verifyToken()
    if (userData) {
      setUser(userData)
      setAuthState('dashboard')
      fetchApplications()
      fetchMeetings()
    } else {
      clearAuth()
      setAuthState('login')
    }
  }

  /* ── Data fetching (authenticated) ────────────────────────────────────── */
  const fetchApplications = async (quiet = false) => {
    try {
      if (!quiet) setLoading(true)
      setError(null)
      const res = await authFetch('http://localhost:8000/applications')
      if (!res.ok) throw new Error('Failed to fetch applications')
      setApplications(await res.json())
    } catch (err) {
      if (err.message !== 'Session expired') setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchMeetings = async (quiet = false) => {
    try {
      if (!quiet) setMeetingsLoading(true)
      setMeetingsError(null)
      const res = await authFetch('http://localhost:8000/meetings')
      if (!res.ok) throw new Error('Failed to fetch meetings')
      setMeetings(await res.json())
    } catch (err) {
      if (err.message !== 'Session expired') setMeetingsError(err.message)
    } finally {
      setMeetingsLoading(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      const res = await authFetch(`http://localhost:8000/applications/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      setApplications(prev => prev.filter(a => a._id !== id))
    } catch (err) {
      if (err.message !== 'Session expired') alert('Error: ' + err.message)
    }
  }

  const handleApplicationStatusChange = async (id, newStatus) => {
    // Optimistic update
    setApplications(prev => prev.map(a => a._id === id ? { ...a, status: newStatus } : a))
    try {
      await authFetch(`http://localhost:8000/applications/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
    } catch {
      fetchApplications() // revert on failure
    }
  }

  const handleDeleteMeeting = async (id) => {
    try {
      const res = await authFetch(`http://localhost:8000/meetings/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      setMeetings(prev => prev.filter(m => m._id !== id))
    } catch (err) {
      if (err.message !== 'Session expired') alert('Error: ' + err.message)
    }
  }

  const handleMeetingStatusChange = async (id, newStatus) => {
    // Optimistic update
    setMeetings(prev => prev.map(m => m._id === id ? { ...m, status: newStatus } : m))
    try {
      await authFetch(`http://localhost:8000/meetings/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
    } catch {
      // Revert on failure
      fetchMeetings()
    }
  }

  const handleLogout = () => {
    clearAuth()
    setUser(null)
    setAuthState('login')
    setAuthError(null)
    setAuthEmail(null)
    setApplications([])
    setMeetings([])
  }

  /* ── Render ────────────────────────────────────────────────────────────── */

  // Loading / checking auth state
  if (authState === 'checking') {
    return (
      <div style={{
        minHeight:'100vh', background:'var(--bg)',
        display:'flex', alignItems:'center', justifyContent:'center',
        flexDirection:'column', gap:16,
      }}>
        <div style={{
          width:40, height:40, background:'var(--red)', borderRadius:10,
          display:'flex', alignItems:'center', justifyContent:'center',
        }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <polygon points="12,2 22,20 2,20" stroke="white" strokeWidth="2.5" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className="spinner" style={{ width:22, height:22 }} />
        <p style={{ fontSize:12, color:'var(--text-3)', letterSpacing:'0.1em', textTransform:'uppercase' }}>
          Verifying session...
        </p>
      </div>
    )
  }

  // Not authenticated — show login page
  if (authState === 'login') {
    return <LoginPage error={authError} email={authEmail} />
  }

  // Authenticated — show dashboard
  return (
    <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh' }}>
      <Topbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onRefresh={() => { fetchApplications(); fetchMeetings() }}
        user={user}
        onLogout={handleLogout}
        applications={applications}
        autoRefresh={autoRefresh}
        setAutoRefresh={setAutoRefresh}
      />
      <div style={{ flex:1, padding:'28px 32px', maxWidth:1280, margin:'0 auto', width:'100%' }}>
        {activeTab === 'dashboard'
          ? <Dashboard
              applications={applications} loading={loading} error={error}
              meetings={meetings} meetingsLoading={meetingsLoading}
              onNavigate={setActiveTab}
            />
          : activeTab === 'meetings'
          ? <Meetings
              meetings={meetings}
              loading={meetingsLoading}
              error={meetingsError}
              onDelete={handleDeleteMeeting}
              onRefresh={fetchMeetings}
              onStatusChange={handleMeetingStatusChange}
            />
          : <Applications applications={applications} loading={loading} error={error} onDelete={handleDelete} onRefresh={fetchApplications} onStatusChange={handleApplicationStatusChange} />
        }
      </div>
    </div>
  )
}
