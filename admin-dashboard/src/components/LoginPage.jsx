import { useState } from 'react'
import Background3D from './Background3D'
import LightPillar from './LightPillar'

const BACKEND = 'http://localhost:8000'

/** Attempts to reach the backend. Returns true if online. */
async function checkBackend() {
  try {
    const res = await fetch(`${BACKEND}/health`, { signal: AbortSignal.timeout(4000) })
    if (!res.ok) return false
    const data = await res.json()
    return data?.status === 'ok'
  } catch {
    return false
  }
}

/** Start Google OAuth flow after confirming backend is alive */
async function startGoogleLogin() {
  window.location.href = `${BACKEND}/auth/login`
}

/* ══════════════════════════════════════════════════════════
   GOOGLE ICON
══════════════════════════════════════════════════════════ */
function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.2l6.7-6.7C35.8 2.5 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.8 6C12.2 13.2 17.6 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.2-3.2-.5-4.7H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.3z"/>
      <path fill="#FBBC05" d="M10.4 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.8-6A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.7l7.8-6z"/>
      <path fill="#34A853" d="M24 48c6.2 0 11.4-2 15.2-5.5l-7.5-5.8c-2 1.4-4.6 2.2-7.7 2.2-6.4 0-11.8-3.7-13.6-9.2l-7.8 6C6.6 42.6 14.6 48 24 48z"/>
    </svg>
  )
}

/* ══════════════════════════════════════════════════════════
   STATIC BUTTON
══════════════════════════════════════════════════════════ */
function StaticButton({ onClick, children, loading }) {
  const [hover, setHover] = useState(false)
  return (
    <button
      disabled={loading}
      onClick={onClick}
      onMouseEnter={() => !loading && setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        width: '100%', padding: '14px 24px', position: 'relative', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
        background: loading
          ? 'rgba(225,6,0,0.12)'
          : hover ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.04)',
        border: `1px solid ${
          loading ? 'rgba(225,6,0,0.35)'
          : hover ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.10)'
        }`,
        borderRadius: 14, cursor: loading ? 'default' : 'pointer',
        fontFamily: 'var(--font)', fontSize: 15, fontWeight: 600,
        color: loading ? 'rgba(255,255,255,0.6)' : '#fff',
        transition: 'all 0.2s ease',
      }}>
      {loading ? (
        <>
          <span style={{ width:18,height:18,border:'2px solid rgba(255,255,255,0.15)',borderTopColor:'rgba(225,6,0,0.8)',borderRadius:'50%',animation:'spin .7s linear infinite',flexShrink:0 }} />
          Redirecting to Google…
        </>
      ) : children}
    </button>
  )
}

/* ══════════════════════════════════════════════════════════
   STATIC CARD
══════════════════════════════════════════════════════════ */
function StaticCard({ children }) {
  return (
    <div style={{ position:'relative', width:'100%', maxWidth:440 }}>
      {/* The card */}
      <div style={{
          position:'relative', zIndex:1,
          background:'#111113',
          border:'1px solid rgba(255,255,255,0.07)',
          borderRadius:20, padding:'44px 40px',
          boxShadow: '0 20px 60px rgba(0,0,0,.5)',
          overflow:'hidden',
        }}>
        <div style={{ position:'absolute',top:0,left:0,right:0,height:1,borderRadius:'20px 20px 0 0',
          background:'linear-gradient(90deg,transparent 8%,rgba(255,255,255,.10) 50%,transparent 92%)', pointerEvents:'none' }} />
        {children}
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════
   CARD CONTENT
══════════════════════════════════════════════════════════ */
function LoginContent() {
  const [loading,  setLoading]  = useState(false)
  const [offline,  setOffline]  = useState(false)

  const handleClick = async () => {
    setLoading(true)
    setOffline(false)
    try {
      const alive = await checkBackend()
      if (!alive) {
        setOffline(true)
        return
      }
      await startGoogleLogin()
      // Give the redirect a moment; reset after 10 s if it doesn't navigate
      setTimeout(() => setLoading(false), 10_000)
    } finally {
      // Only reset immediately if we didn't actually navigate
      if (document.visibilityState !== 'hidden') setLoading(false)
    }
  }

  return (
    <>
      <div style={{ textAlign:'center', marginBottom:34 }}>
        <div style={{ width:64,height:64,borderRadius:18,margin:'0 auto 20px',
          background:'linear-gradient(135deg,#E10600,#ff3520)',
          display:'flex',alignItems:'center',justifyContent:'center',
          boxShadow:'0 0 0 8px rgba(225,6,0,.09),0 10px 40px rgba(225,6,0,.40)' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <polygon points="12,2 22,20 2,20" stroke="white" strokeWidth="2.5" strokeLinejoin="round" fill="none"/>
          </svg>
        </div>
        <h1 style={{ fontSize:30,fontWeight:800,color:'#fff',letterSpacing:'-0.03em',marginBottom:5 }}>Admin Portal</h1>
        <p style={{ fontSize:12,color:'var(--text-3)',letterSpacing:'0.14em',textTransform:'uppercase' }}>
          Wireframe Visuals · Restricted
        </p>
      </div>

      <div style={{ display:'flex',alignItems:'center',gap:14,marginBottom:22 }}>
        <div style={{ flex:1,height:1,background:'rgba(255,255,255,.07)' }} />
        <span style={{ fontSize:10.5,color:'var(--text-3)',letterSpacing:'.12em' }}>SIGN IN WITH</span>
        <div style={{ flex:1,height:1,background:'rgba(255,255,255,.07)' }} />
      </div>

      <StaticButton onClick={handleClick} loading={loading}>
        <GoogleIcon /> Continue with Google
      </StaticButton>

      {offline && (
        <div style={{
          marginTop:14, padding:'10px 14px',
          background:'rgba(225,6,0,.10)', border:'1px solid rgba(225,6,0,.30)',
          borderRadius:10, display:'flex', alignItems:'flex-start', gap:10,
        }}>
          <span style={{ fontSize:16, flexShrink:0 }}>⚠️</span>
          <div>
            <p style={{ fontSize:12.5, fontWeight:700, color:'#ff6b6b', marginBottom:3 }}>Backend is offline</p>
            <p style={{ fontSize:11.5, color:'var(--text-3)', lineHeight:1.6 }}>
              Start the server first:<br/>
              <code style={{ fontSize:11, color:'rgba(255,255,255,.5)', letterSpacing:'0.04em' }}>
                uvicorn main:app --reload --port 8000
              </code>
            </p>
          </div>
        </div>
      )}

      <p style={{ marginTop:22,fontSize:11.5,color:'var(--text-3)',textAlign:'center',lineHeight:1.8 }}>
        Only authorised accounts can access this portal.<br/>All login attempts are securely logged.
      </p>
    </>
  )
}

function UnauthorizedContent({ email, onRetry }) {
  return (
    <>
      <div style={{ textAlign:'center',marginBottom:26 }}>
        <div style={{ width:60,height:60,borderRadius:16,background:'rgba(225,6,0,.10)',border:'1px solid rgba(225,6,0,.25)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 18px',fontSize:26 }}>🚫</div>
        <h2 style={{ fontSize:22,fontWeight:800,color:'#fff',marginBottom:8 }}>Unauthorised</h2>
        <p style={{ fontSize:13.5,color:'var(--text-2)',lineHeight:1.7 }}><strong style={{ color:'var(--red)' }}>{email}</strong> is not on the allow-list.</p>
      </div>
      <div style={{ background:'rgba(225,6,0,.07)',border:'1px solid rgba(225,6,0,.18)',borderRadius:10,padding:'14px 16px',marginBottom:22 }}>
        <p style={{ fontSize:12.5,color:'var(--text-2)',lineHeight:1.7 }}>Contact the system administrator to have your email added.</p>
      </div>
      <StaticButton onClick={onRetry}><GoogleIcon /> Try a different account</StaticButton>
    </>
  )
}

function ErrorContent({ message, onRetry }) {
  return (
    <>
      <div style={{ textAlign:'center',marginBottom:26 }}>
        <div style={{ fontSize:44,marginBottom:14 }}>⚠️</div>
        <h2 style={{ fontSize:20,fontWeight:700,color:'#fff',marginBottom:8 }}>Login Failed</h2>
        <p style={{ fontSize:13,color:'var(--text-2)',lineHeight:1.6 }}>{message}</p>
      </div>
      <StaticButton onClick={onRetry}>Try Again</StaticButton>
    </>
  )
}

/* ══════════════════════════════════════════════════════════
   MAIN LOGIN PAGE
══════════════════════════════════════════════════════════ */
export default function LoginPage({ error, email }) {
  const handleLogin = () => startGoogleLogin()

  const content = () => {
    if (error === 'unauthorized')  return <UnauthorizedContent email={email} onRetry={handleLogin} />
    if (error === 'access_denied') return <ErrorContent message="You declined the Google sign-in." onRetry={handleLogin} />
    if (error)                      return <ErrorContent message={`Login failed: ${error.replace(/_/g,' ')}`} onRetry={handleLogin} />
    return <LoginContent />
  }

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center', padding:24, position:'relative', overflow:'hidden' }}>

      {/* Light Pillar Background (Static) */}
      <div style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
          <LightPillar
            topColor="#ff2929"
            bottomColor="#000000"
            intensity={1}
            rotationSpeed={0.3}
            glowAmount={0.002}
            pillarWidth={3}
            pillarHeight={0.4}
            noiseIntensity={0.5}
            pillarRotation={25}
            interactive={false}
            mixBlendMode="screen"
            quality="high"
          />
        </div>
      </div>

      {/* Layer 2 — subtle dot grid overlay */}
      <div style={{ position:'absolute',inset:0,pointerEvents:'none',
        backgroundImage:'radial-gradient(rgba(255,255,255,0.025) 1px,transparent 1px)',
        backgroundSize:'32px 32px' }} />

      {/* Layer 3 — card centrally aligned */}
      <div style={{ position:'relative',zIndex:1,width:'100%',maxWidth: 440, margin: '0 auto', display:'flex', alignItems: 'center', justifyContent:'center', animation:'fadeUp .55s var(--ease) forwards' }}>
        <StaticCard>{content()}</StaticCard>
      </div>

      <p style={{ position:'absolute',bottom:20,fontSize:10.5,color:'rgba(255,255,255,.15)',letterSpacing:'.12em',textTransform:'uppercase',zIndex:1 }}>
        WIREFRAME VISUALS © 2025
      </p>
    </div>
  )
}
