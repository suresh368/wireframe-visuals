import { useState, useEffect, useRef, useMemo } from 'react'
import { Bell, Settings, RefreshCw, LogOut, X, ChevronRight, MapPin, Briefcase, Clock, Shield, Database, Moon, ToggleLeft, ToggleRight, Info } from 'lucide-react'

const navItems = [
  { id: 'dashboard',    label: 'HOME' },
  { id: 'applications', label: 'APPLICATIONS' },
  { id: 'meetings',     label: 'MEETINGS' },
]

/* ── Shared icon button ── */
function IconBtn({ children, onClick, title, badge }) {
  return (
    <div style={{ position: 'relative' }}>
      <button
        title={title} onClick={onClick}
        style={{ width:34, height:34, border:'1px solid var(--border)', background:'var(--lift)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-3)', cursor:'pointer', transition:'all 0.15s' }}
        onMouseEnter={e => { e.currentTarget.style.borderColor='var(--red)'; e.currentTarget.style.color='var(--red)'; e.currentTarget.style.background='var(--red-bg)' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text-3)'; e.currentTarget.style.background='var(--lift)' }}
      >{children}</button>
      {badge > 0 && (
        <span style={{ position:'absolute', top:-5, right:-5, background:'var(--red)', color:'white', fontSize:9, fontWeight:800, borderRadius:10, minWidth:16, height:16, display:'flex', alignItems:'center', justifyContent:'center', padding:'0 3px', border:'2px solid var(--surface)' }}>
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </div>
  )
}

/* ── NOTIFICATIONS DROPDOWN ── */
function NotificationsPanel({ applications, onClose, onNavigate, lastChecked }) {
  const ref = useRef(null)

  // Click-outside to close
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose() }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  const recent = [...(applications || [])]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 6)

  // Use a session-based threshold for the "New" text label/highlights inside the panel
  // This makes them stay highlighted while the tab is open, but unread items are those after lastChecked
  const unreadItems = (applications || []).filter(a => new Date(a.created_at).getTime() > lastChecked)



  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr)
    const m = Math.floor(diff / 60000)
    const h = Math.floor(diff / 3600000)
    const d = Math.floor(diff / 86400000)
    if (m < 1)  return 'Just now'
    if (m < 60) return `${m}m ago`
    if (h < 24) return `${h}h ago`
    return `${d}d ago`
  }

  return (
    <div ref={ref} style={{
      position: 'absolute', top: 'calc(100% + 10px)', right: 0,
      width: 340, background: 'var(--surface)',
      border: '1px solid var(--border)', borderRadius: 12,
      boxShadow: '0 16px 48px rgba(0,0,0,0.5)',
      zIndex: 200, overflow: 'hidden',
      animation: 'fadeUp 0.18s ease forwards',
    }}>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'14px 16px', borderBottom:'1px solid var(--border)' }}>
        <div>
          <span style={{ fontSize:13, fontWeight:700, color:'var(--text-1)' }}>Notifications</span>
          {unreadItems.length > 0 && (
            <span style={{ marginLeft:8, fontSize:10, fontWeight:700, background:'var(--red)', color:'white', borderRadius:10, padding:'2px 7px' }}>
              {unreadItems.length} new
            </span>
          )}
        </div>
        <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-3)', display:'flex' }}>
          <X size={14} />
        </button>
      </div>

      {/* Notification list */}
      {recent.length === 0 ? (
        <div style={{ padding:32, textAlign:'center', color:'var(--text-3)', fontSize:12 }}>
          <Bell size={24} style={{ marginBottom:8, opacity:0.3 }} />
          <p>No applications yet</p>
        </div>
      ) : (
        <div style={{ maxHeight:320, overflowY:'auto' }}>
          {recent.map((app, i) => {
            const isNew = new Date(app.created_at).getTime() > lastChecked
            return (
              <div key={app._id} onClick={() => { onNavigate('applications'); onClose() }} style={{
                display:'flex', gap:12, padding:'12px 16px',
                borderBottom: i < recent.length - 1 ? '1px solid var(--border)' : 'none',
                background: isNew ? 'rgba(225,6,0,0.03)' : 'transparent',
                transition:'background 0.15s', cursor:'pointer',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--lift)'}
                onMouseLeave={e => e.currentTarget.style.background = isNew ? 'rgba(225,6,0,0.03)' : 'transparent'}
              >
                {/* Avatar */}
                <div style={{ width:34, height:34, borderRadius:'50%', background:'var(--red)', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:13, flexShrink:0 }}>
                  {app.name.charAt(0).toUpperCase()}
                </div>
                {/* Info */}
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                    <span style={{ fontSize:12.5, fontWeight:600, color:'var(--text-1)' }}>{app.name}</span>
                    <span style={{ fontSize:10, color:'var(--text-3)', flexShrink:0, marginLeft:6 }}>{timeAgo(app.created_at)}</span>
                  </div>
                  <div style={{ display:'flex', gap:8, marginTop:3, flexWrap:'wrap' }}>
                    <span style={{ fontSize:11, color:'var(--text-3)', display:'flex', alignItems:'center', gap:3 }}>
                      <Briefcase size={9}/> {app.role}
                    </span>
                    <span style={{ fontSize:11, color:'var(--text-3)', display:'flex', alignItems:'center', gap:3 }}>
                      <MapPin size={9}/> {app.location}
                    </span>
                  </div>
                </div>
                {/* New dot */}
                {isNew && <div style={{ width:7, height:7, borderRadius:'50%', background:'var(--red)', flexShrink:0, marginTop:5, boxShadow:'0 0 10px var(--red)' }} />}
              </div>
            )
          })}
        </div>
      )}

      {/* Footer */}
      <div style={{ padding:'10px 16px', borderTop:'1px solid var(--border)' }}>
        <button
          onClick={() => { onNavigate('applications'); onClose() }}
          style={{ width:'100%', padding:'8px', background:'var(--lift)', border:'1px solid var(--border)', borderRadius:8, color:'var(--text-2)', fontSize:11.5, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:6, transition:'all 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor='var(--red)'; e.currentTarget.style.color='var(--red)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text-2)' }}
        >
          View All Applications <ChevronRight size={12}/>
        </button>
      </div>
    </div>
  )
}

/* ── SETTINGS PANEL ── */
function SettingsPanel({ user, onClose, autoRefresh, setAutoRefresh }) {
  const ref = useRef(null)
  const [darkMode,    setDarkMode]    = useState(true)
  const [emailAlerts, setEmailAlerts] = useState(true)

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose() }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  const Toggle = ({ value, onChange }) => (
    <button onClick={() => onChange(!value)} style={{ background:'none', border:'none', cursor:'pointer', color: value ? 'var(--red)' : 'var(--text-3)', display:'flex', padding:0, transition:'color 0.15s' }}>
      {value ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
    </button>
  )

  const Row = ({ icon, label, sub, control }) => (
    <div style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 20px', borderBottom:'1px solid var(--border)' }}>
      <div style={{ color:'var(--text-3)', display:'flex', flexShrink:0 }}>{icon}</div>
      <div style={{ flex:1 }}>
        <p style={{ fontSize:13, fontWeight:600, color:'var(--text-1)', marginBottom:2 }}>{label}</p>
        {sub && <p style={{ fontSize:11, color:'var(--text-3)' }}>{sub}</p>}
      </div>
      {control}
    </div>
  )

  return (
    <div ref={ref} style={{
      position: 'absolute', top: 'calc(100% + 10px)', right: 0,
      width: 320, background: 'var(--surface)',
      border: '1px solid var(--border)', borderRadius: 12,
      boxShadow: '0 16px 48px rgba(0,0,0,0.5)',
      zIndex: 200, overflow: 'hidden',
      animation: 'fadeUp 0.18s ease forwards',
    }}>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'14px 20px', borderBottom:'1px solid var(--border)' }}>
        <span style={{ fontSize:13, fontWeight:700, color:'var(--text-1)', display:'flex', alignItems:'center', gap:8 }}>
          <Settings size={14} style={{ color:'var(--text-3)' }}/> Settings
        </span>
        <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-3)', display:'flex' }}>
          <X size={14} />
        </button>
      </div>

      {/* Account */}
      {user && (
        <div style={{ padding:'14px 20px', borderBottom:'1px solid var(--border)', background:'var(--surface2)' }}>
          <p style={{ fontSize:10, fontWeight:700, color:'var(--text-3)', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:10 }}>Account</p>
          <div style={{ display:'flex', gap:10, alignItems:'center' }}>
            {user.picture
              ? <img src={user.picture} alt={user.name} style={{ width:36, height:36, borderRadius:'50%', objectFit:'cover' }} />
              : <div style={{ width:36, height:36, borderRadius:'50%', background:'var(--red)', color:'white', fontWeight:800, fontSize:14, display:'flex', alignItems:'center', justifyContent:'center' }}>{user.name?.charAt(0)}</div>
            }
            <div>
              <p style={{ fontSize:13, fontWeight:600, color:'var(--text-1)' }}>{user.name}</p>
              <p style={{ fontSize:11, color:'var(--text-3)' }}>{user.email}</p>
            </div>
            <span style={{ marginLeft:'auto', fontSize:10, fontWeight:700, background:'var(--red-bg)', color:'var(--red)', border:'1px solid var(--red-mid)', borderRadius:6, padding:'3px 8px' }}>ADMIN</span>
          </div>
        </div>
      )}

      {/* Preferences */}
      <div style={{ padding:'12px 20px 4px', background:'var(--surface2)' }}>
        <p style={{ fontSize:10, fontWeight:700, color:'var(--text-3)', textTransform:'uppercase', letterSpacing:'0.1em' }}>Preferences</p>
      </div>

      <Row icon={<Moon size={15}/>}   label="Dark Mode"       sub="Always on for admin"      control={<Toggle value={darkMode}    onChange={setDarkMode} />} />
      <Row icon={<RefreshCw size={15}/>} label="Auto Refresh"  sub="Refresh data every 30s"  control={<Toggle value={autoRefresh} onChange={setAutoRefresh} />} />
      <Row icon={<Bell size={15}/>}   label="Email Alerts"    sub="New application alerts"   control={<Toggle value={emailAlerts} onChange={setEmailAlerts} />} />

      {/* Info */}
      <div style={{ padding:'10px 20px 4px', background:'var(--surface2)', marginTop:4 }}>
        <p style={{ fontSize:10, fontWeight:700, color:'var(--text-3)', textTransform:'uppercase', letterSpacing:'0.1em' }}>System</p>
      </div>
      <Row icon={<Database size={15}/>} label="Backend"  sub="localhost:8000" control={<span style={{ fontSize:10, fontWeight:700, color:'var(--green)', background:'var(--green-bg)', borderRadius:6, padding:'3px 8px' }}>ONLINE</span>} />
      <Row icon={<Shield size={15}/>}   label="Auth"     sub="Google OAuth 2.0 · JWT" control={<span style={{ fontSize:10, fontWeight:700, color:'var(--green)', background:'var(--green-bg)', borderRadius:6, padding:'3px 8px' }}>ACTIVE</span>} />

      {/* Version */}
      <div style={{ padding:'12px 20px', textAlign:'center' }}>
        <p style={{ fontSize:10, color:'var(--text-3)' }}>Wireframe Visuals Admin · v1.0.0</p>
      </div>
    </div>
  )
}

/* ── MAIN TOPBAR ── */
export default function Topbar({ 
  activeTab, setActiveTab, onRefresh, user, onLogout, applications,
  autoRefresh, setAutoRefresh 
}) {
  const [showNotif,    setShowNotif]    = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  // Track when last acknowledged; persistent in localStorage
  const [lastChecked, setLastChecked] = useState(() => {
    return parseInt(localStorage.getItem('wv_last_checked_applications') || '0', 10)
  })

  // Update lastChecked ONLY when opening panel OR if we are on applications tab
  // This marks them as "seen"
  useEffect(() => {
    if (showNotif || activeTab === 'applications') {
      const latestApp = (applications || []).reduce((max, app) => {
        const t = new Date(app.created_at).getTime()
        return t > max ? t : max
      }, 0)
      
      if (latestApp > lastChecked) {
        setLastChecked(latestApp)
        localStorage.setItem('wv_last_checked_applications', latestApp.toString())
      }
    }
  }, [showNotif, activeTab, applications])

  const unreadCount = useMemo(() => {
    return (applications || []).filter(a => {
      const createdAt = new Date(a.created_at).getTime()
      return createdAt > lastChecked
    }).length
  }, [applications, lastChecked])

  return (
    <header style={{
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      boxShadow: 'var(--shadow)',
      position: 'sticky', top: 0, zIndex: 50,
    }}>
      <div style={{ maxWidth:1280, margin:'0 auto', padding:'0 32px', height:60, display:'flex', alignItems:'center', gap:32 }}>

        {/* Logo */}
        <div style={{ display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
          <div style={{ width:32, height:32, background:'var(--red)', display:'flex', alignItems:'center', justifyContent:'center', borderRadius:8 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <polygon points="12,2 22,20 2,20" stroke="white" strokeWidth="2.5" strokeLinejoin="round" />
            </svg>
          </div>
          <span style={{ fontWeight:800, fontSize:13, letterSpacing:'0.05em', color:'var(--text-1)' }}>WIREFRAME</span>
        </div>

        {/* Nav */}
        <nav style={{ display:'flex', alignItems:'center', gap:4, flex:1 }}>
          {navItems.map(({ id, label }) => (
            <button key={id} onClick={() => setActiveTab(id)} style={{
              padding:'7px 18px', borderRadius:8,
              border: activeTab === id ? 'none' : '1px solid transparent',
              background: activeTab === id ? 'var(--red)' : 'transparent',
              color: activeTab === id ? 'white' : 'var(--text-3)',
              fontFamily:'var(--font)', fontSize:12, fontWeight:700,
              letterSpacing:'0.08em', cursor:'pointer', transition:'all 0.15s',
            }}>{label}</button>
          ))}
        </nav>

        {/* Right-side actions */}
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <IconBtn onClick={onRefresh} title="Refresh data"><RefreshCw size={15} /></IconBtn>

          {/* Settings */}
          <div style={{ position:'relative' }}>
            <IconBtn title="Settings" onClick={() => { setShowSettings(s => !s); setShowNotif(false) }}>
              <Settings size={15} />
            </IconBtn>
            {showSettings && (
              <SettingsPanel 
                user={user} 
                onClose={() => setShowSettings(false)} 
                autoRefresh={autoRefresh}
                setAutoRefresh={setAutoRefresh}
              />
            )}
          </div>

          {/* Notifications */}
          <div style={{ position:'relative' }}>
            <IconBtn title="Notifications" onClick={() => { setShowNotif(s => !s); setShowSettings(false) }} badge={unreadCount}>
              <Bell size={15} />
            </IconBtn>
            {showNotif && (
              <NotificationsPanel
                applications={applications}
                onClose={() => setShowNotif(false)}
                onNavigate={setActiveTab}
                lastChecked={lastChecked}
              />
            )}
          </div>

          {/* User info */}
          {user && (
            <div style={{ display:'flex', alignItems:'center', gap:8, marginLeft:4 }}>
              {user.picture
                ? <img src={user.picture} alt={user.name} style={{ width:30, height:30, borderRadius:'50%', objectFit:'cover', border:'2px solid var(--border2)' }} />
                : <div style={{ width:30, height:30, borderRadius:'50%', background:'var(--red)', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:12 }}>{user.name?.charAt(0).toUpperCase()}</div>
              }
              <div style={{ display:'flex', flexDirection:'column', gap:1 }}>
                <span style={{ fontSize:12, fontWeight:600, color:'var(--text-1)', lineHeight:1 }}>{user.name}</span>
                <span style={{ fontSize:10, color:'var(--text-3)', lineHeight:1 }}>{user.email}</span>
              </div>
            </div>
          )}

          {/* Logout */}
          <button onClick={onLogout} title="Sign out" style={{
            display:'flex', alignItems:'center', gap:6,
            padding:'7px 12px', border:'1px solid var(--border)',
            background:'var(--lift)', borderRadius:8,
            color:'var(--text-3)', fontFamily:'var(--font)',
            fontSize:11, fontWeight:700, cursor:'pointer',
            transition:'all 0.15s', textTransform:'uppercase', letterSpacing:'0.06em',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor='var(--red)'; e.currentTarget.style.color='var(--red)'; e.currentTarget.style.background='var(--red-bg)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text-3)'; e.currentTarget.style.background='var(--lift)' }}
          >
            <LogOut size={13} /> Sign Out
          </button>
        </div>
      </div>
    </header>
  )
}
