import { useState } from 'react'
import { Search, FileText, ExternalLink, Trash2, X, ChevronDown, ChevronUp, Check, Phone, MapPin, Briefcase, Calendar } from 'lucide-react'

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS_CFG = {
  pending:  { label: 'Under Review', bg: 'rgba(245,158,11,0.12)',  color: '#f59e0b',  border: 'rgba(245,158,11,0.3)',  dot: '#f59e0b'  },
  approved: { label: 'Shortlisted',  bg: 'rgba(34,197,94,0.12)',   color: '#22c55e',  border: 'rgba(34,197,94,0.3)',   dot: '#22c55e'  },
  rejected: { label: 'Rejected',     bg: 'rgba(225,6,0,0.10)',     color: '#E10600',  border: 'rgba(225,6,0,0.28)',    dot: '#E10600'  },
}

function StatusPill({ status }) {
  const cfg = STATUS_CFG[status] || STATUS_CFG.pending
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      fontSize: 11, fontWeight: 700, padding: '4px 12px',
      borderRadius: 20, background: cfg.bg, color: cfg.color,
      border: `1px solid ${cfg.border}`, whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: cfg.dot, flexShrink: 0 }} />
      {cfg.label}
    </span>
  )
}

function ExperienceBadge({ exp }) {
  const n = parseFloat(exp)
  const cfg = n < 2 ? { label: 'Junior',    bg: 'rgba(99,102,241,0.1)', color: '#818cf8', border: 'rgba(99,102,241,0.25)' }
            : n < 5 ? { label: 'Mid-Level', bg: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: 'rgba(245,158,11,0.25)' }
            :         { label: 'Senior',    bg: 'rgba(34,197,94,0.1)',  color: '#22c55e', border: 'rgba(34,197,94,0.25)'  }
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20,
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
    }}>
      {exp} yrs · {cfg.label}
    </span>
  )
}

// ── Single Application Card ───────────────────────────────────────────────────
function AppCard({ app, i, onDelete, onStatusChange }) {
  const [open,        setOpen]        = useState(false)
  const [confirmDel,  setConfirmDel]  = useState(false)
  const [confirmAct,  setConfirmAct]  = useState(null) // 'approved' | 'rejected'
  const [acting,      setActing]      = useState(false)
  const [deleting,    setDeleting]    = useState(false)

  const status = app.status || 'pending'
  const cfg    = STATUS_CFG[status]

  const date = new Date(app.created_at).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  })

  const doStatusChange = async (newStatus) => {
    setActing(true)
    await onStatusChange(app._id, newStatus)
    setActing(false)
    setConfirmAct(null)
  }

  const doDelete = async () => {
    setDeleting(true)
    await onDelete(app._id)
  }

  return (
    <div style={{
      background: 'var(--surface)', border: `1px solid ${status === 'approved' ? 'rgba(34,197,94,0.2)' : status === 'rejected' ? 'rgba(225,6,0,0.15)' : 'var(--border)'}`,
      borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)',
      transition: 'border-color 0.3s', overflow: 'hidden',
    }}>

      {/* ── Card header ── */}
      <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>

        {/* Avatar */}
        <div style={{
          width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
          background: status === 'approved' ? 'linear-gradient(135deg,#166534,#22c55e)'
                    : status === 'rejected' ? 'linear-gradient(135deg,#7f1d1d,#E10600)'
                    : 'linear-gradient(135deg,#E10600,#ff3520)',
          color: 'white', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontWeight: 800, fontSize: 16,
        }}>
          {app.name.charAt(0).toUpperCase()}
        </div>

        {/* Name + meta */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-1)' }}>{app.name}</span>
            <StatusPill status={status} />
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 4, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11.5, color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Briefcase size={10} /> {app.role}
            </span>
            <span style={{ fontSize: 11.5, color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={10} /> {app.location}
            </span>
            <span style={{ fontSize: 11.5, color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Calendar size={10} /> {date}
            </span>
          </div>
        </div>

        {/* Experience badge */}
        <ExperienceBadge exp={app.experience} />

        {/* Expand toggle */}
        <button
          onClick={() => setOpen(o => !o)}
          style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--lift)', border: '1px solid var(--border)', borderRadius: 6, cursor: 'pointer', color: 'var(--text-3)', flexShrink: 0, transition: 'all 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--red)'; e.currentTarget.style.color = 'var(--red)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)' }}
        >
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {/* ── Main action bar ── */}
      <div style={{ padding: '0 20px 16px', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>

        {/* Resume link */}
        <a
          href={`http://localhost:8000/resume/${app.resume}`}
          target="_blank" rel="noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 14px', borderRadius: 7, background: 'var(--surface2)', border: '1px solid var(--border2)', color: 'var(--text-1)', fontSize: 12, fontWeight: 700, textDecoration: 'none', transition: 'all 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--text-2)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border2)'}
        >
          <FileText size={12} /> Resume
        </a>

        {/* Portfolio */}
        <a
          href={app.portfolio} target="_blank" rel="noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 14px', borderRadius: 7, background: 'var(--surface2)', border: '1px solid var(--border2)', color: 'var(--text-1)', fontSize: 12, fontWeight: 700, textDecoration: 'none', transition: 'all 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--text-2)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border2)'}
        >
          <ExternalLink size={12} /> Portfolio
        </a>

        <div style={{ flex: 1 }} />

        {/* ── APPROVE / REJECT — the main actions ── */}
        {confirmAct ? (
          // Confirmation mini-dialog
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: confirmAct === 'approved' ? 'rgba(34,197,94,0.08)' : 'rgba(225,6,0,0.08)',
            border: `1px solid ${confirmAct === 'approved' ? 'rgba(34,197,94,0.3)' : 'rgba(225,6,0,0.3)'}`,
            borderRadius: 8, padding: '8px 14px',
          }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: confirmAct === 'approved' ? '#22c55e' : '#E10600' }}>
              {confirmAct === 'approved' ? '✓ Shortlist & send approval email?' : '✗ Reject & notify applicant?'}
            </span>
            <button
              onClick={() => doStatusChange(confirmAct)}
              disabled={acting}
              style={{
                padding: '5px 14px', borderRadius: 6, border: 'none', cursor: 'pointer',
                background: confirmAct === 'approved' ? '#22c55e' : '#E10600',
                color: 'white', fontSize: 12, fontWeight: 700,
                display: 'flex', alignItems: 'center', gap: 4,
              }}
            >
              {acting ? <span className="spinner" style={{ width: 10, height: 10 }} /> : 'Confirm'}
            </button>
            <button
              onClick={() => setConfirmAct(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex', padding: 4 }}
            ><X size={13} /></button>
          </div>
        ) : status === 'pending' ? (
          // Primary actions — only shown when pending
          <>
            <button
              onClick={() => setConfirmAct('approved')}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '8px 20px', borderRadius: 7, border: 'none', cursor: 'pointer',
                background: 'rgba(34,197,94,0.12)', color: '#22c55e',
                border: '1.5px solid rgba(34,197,94,0.35)',
                fontSize: 12, fontWeight: 800, letterSpacing: '0.04em',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#22c55e'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#22c55e' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(34,197,94,0.12)'; e.currentTarget.style.color = '#22c55e'; e.currentTarget.style.borderColor = 'rgba(34,197,94,0.35)' }}
            >
              <Check size={13} /> Approve
            </button>
            <button
              onClick={() => setConfirmAct('rejected')}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '8px 20px', borderRadius: 7, cursor: 'pointer',
                background: 'rgba(225,6,0,0.08)', color: '#E10600',
                border: '1.5px solid rgba(225,6,0,0.28)',
                fontSize: 12, fontWeight: 800, letterSpacing: '0.04em',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#E10600'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#E10600' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(225,6,0,0.08)'; e.currentTarget.style.color = '#E10600'; e.currentTarget.style.borderColor = 'rgba(225,6,0,0.28)' }}
            >
              <X size={13} /> Reject
            </button>
          </>
        ) : (
          // Already decided — show undo option
          <button
            onClick={() => doStatusChange('pending')}
            style={{
              padding: '7px 14px', borderRadius: 7, background: 'var(--lift)',
              border: '1px solid var(--border)', color: 'var(--text-3)',
              fontSize: 11, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--text-2)'; e.currentTarget.style.color = 'var(--text-1)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)' }}
          >
            ↩ Move back to Review
          </button>
        )}

        {/* Delete */}
        {confirmDel ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--red-bg)', border: '1px solid var(--red-mid)', borderRadius: 7, padding: '6px 10px' }}>
            <span style={{ fontSize: 11, color: 'var(--red)', fontWeight: 700 }}>Delete permanently?</span>
            <button onClick={doDelete} disabled={deleting} style={{ padding: '4px 12px', background: 'var(--red)', border: 'none', color: 'white', fontSize: 11, fontWeight: 700, borderRadius: 5, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
              {deleting ? <span className="spinner" style={{ width: 10, height: 10 }} /> : 'Yes'}
            </button>
            <button onClick={() => setConfirmDel(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex' }}><X size={12} /></button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmDel(true)}
            style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: '1px solid var(--border)', borderRadius: 7, cursor: 'pointer', color: 'var(--text-3)', transition: 'all 0.15s', flexShrink: 0 }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--red-mid)'; e.currentTarget.style.color = 'var(--red)'; e.currentTarget.style.background = 'var(--red-bg)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)'; e.currentTarget.style.background = 'transparent' }}
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>

      {/* ── Expanded detail panel ── */}
      {open && (
        <div style={{ borderTop: '1px solid var(--border)', padding: '16px 20px 20px', background: 'var(--surface2)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 16, marginBottom: 16 }}>
            {[
              [<Phone size={11} />,      'Phone',     app.phone],
              [<MapPin size={11} />,     'Location',  app.location],
              [<Briefcase size={11} />,  'Role',      app.role],
              [<Calendar size={11} />,   'Applied',   date],
            ].map(([icon, label, val]) => (
              <div key={label}>
                <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-3)', marginBottom: 5, display: 'flex', alignItems: 'center', gap: 5 }}>{icon} {label}</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-2)', fontWeight: 500 }}>{val}</div>
              </div>
            ))}
          </div>

          {/* Links */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
            <a href={app.portfolio} target="_blank" rel="noreferrer" style={{ fontSize: 11.5, color: 'var(--blue)', display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}>
              <ExternalLink size={10} /> Portfolio
            </a>
            {app.showreel && app.showreel !== 'None provided' && (
              <a href={app.showreel} target="_blank" rel="noreferrer" style={{ fontSize: 11.5, color: 'var(--blue)', display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}>
                <ExternalLink size={10} /> Showreel
              </a>
            )}
          </div>

          {/* Message */}
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-3)', marginBottom: 8 }}>Cover Letter / Message</div>
          <p style={{ fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.8, borderLeft: '2px solid var(--red)', paddingLeft: 14, margin: 0, maxWidth: 700 }}>
            {app.message}
          </p>
        </div>
      )}
    </div>
  )
}

// ── Main Applications Page ────────────────────────────────────────────────────
export default function Applications({ applications, loading, error, onDelete, onRefresh, onStatusChange }) {
  const [search,  setSearch]  = useState('')
  const [statusF, setStatusF] = useState('all')
  const [roleF,   setRoleF]   = useState('all')
  const [sort,    setSort]    = useState('newest')

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 120, gap: 12, color: 'var(--text-2)' }}>
      <div className="spinner" /> Loading applications...
    </div>
  )

  if (error) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, padding: 120, textAlign: 'center' }}>
      <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-1)' }}>Backend Offline</h3>
      <p style={{ fontSize: 13, color: 'var(--text-2)' }}>Start server at <code style={{ color: 'var(--red)' }}>localhost:8000</code></p>
      <button onClick={onRefresh} style={{ padding: '10px 28px', background: 'var(--red)', color: 'white', border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}>Retry</button>
    </div>
  )

  const roles = ['all', ...new Set(applications.map(a => a.role))]
  let filtered = applications.filter(a => {
    const q = search.toLowerCase()
    const st = a.status || 'pending'
    return (!q || [a.name, a.email, a.role, a.location].some(v => v.toLowerCase().includes(q)))
        && (statusF === 'all' || st === statusF)
        && (roleF   === 'all' || a.role === roleF)
  })
  filtered = [...filtered].sort((a, b) =>
    sort === 'newest' ? new Date(b.created_at) - new Date(a.created_at) :
    sort === 'oldest' ? new Date(a.created_at) - new Date(b.created_at) :
    a.name.localeCompare(b.name)
  )

  const counts = {
    pending:  applications.filter(a => !a.status || a.status === 'pending').length,
    approved: applications.filter(a => a.status === 'approved').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  }

  const inputStyle = {
    border: '1px solid var(--border)', borderRadius: 8,
    background: 'var(--lift)', color: 'var(--text-1)',
    fontFamily: 'var(--font)', fontSize: 13, outline: 'none',
  }

  return (
    <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-1)', letterSpacing: '-0.02em' }}>Applications</h1>
          <p style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 3 }}>{filtered.length} of {applications.length} applications</p>
        </div>
        <button onClick={onRefresh} style={{ ...inputStyle, padding: '8px 18px', cursor: 'pointer', fontSize: 12, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>↻ Refresh</button>
      </div>

      {/* Stat pills */}
      <div style={{ display: 'flex', gap: 12 }}>
        {[
          { label: 'Total',      val: applications.length, color: 'var(--text-1)', key: 'all'      },
          { label: 'Under Review', val: counts.pending,    color: '#f59e0b',       key: 'pending'  },
          { label: 'Shortlisted',  val: counts.approved,   color: '#22c55e',       key: 'approved' },
          { label: 'Rejected',     val: counts.rejected,   color: '#E10600',       key: 'rejected' },
        ].map(s => (
          <button
            key={s.key}
            onClick={() => setStatusF(s.key)}
            style={{
              background: statusF === s.key ? 'var(--surface2)' : 'var(--surface)',
              border: `1px solid ${statusF === s.key ? 'var(--border2)' : 'var(--border)'}`,
              borderRadius: 10, padding: '12px 20px', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', gap: 4, minWidth: 110,
              transition: 'all 0.15s', textAlign: 'left',
            }}
          >
            <span style={{ fontSize: 24, fontWeight: 800, color: s.color, letterSpacing: '-0.03em' }}>{s.val}</span>
            <span style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{s.label}</span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200, position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, color: 'var(--text-3)', pointerEvents: 'none' }} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email, role, location..."
            style={{ ...inputStyle, width: '100%', padding: '9px 10px 9px 32px' }}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex' }}>
              <X size={13} />
            </button>
          )}
        </div>
        <select value={roleF}   onChange={e => setRoleF(e.target.value)}   style={{ ...inputStyle, padding: '9px 12px', cursor: 'pointer' }}>
          {roles.map(r => <option key={r} value={r}>{r === 'all' ? 'All Roles' : r}</option>)}
        </select>
        <select value={sort}    onChange={e => setSort(e.target.value)}    style={{ ...inputStyle, padding: '9px 12px', cursor: 'pointer' }}>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name">Name A → Z</option>
        </select>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div style={{ padding: '80px 0', textAlign: 'center', color: 'var(--text-3)', fontSize: 13 }}>
          No applications found matching your filters.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((app, i) => (
            <AppCard
              key={app._id} app={app} i={i}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  )
}
