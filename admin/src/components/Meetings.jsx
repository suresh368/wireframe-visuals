import { useState } from 'react'
import { Search, Trash2, X, ChevronDown, ChevronUp, Calendar, Clock, Briefcase, Phone, Mail, Check } from 'lucide-react'

// ── Status config (mirrors Applications.jsx style) ────────────────────────────
const STATUS_CFG = {
  pending:   { label: 'Pending',   bg: 'rgba(245,158,11,0.12)',  color: '#f59e0b',  border: 'rgba(245,158,11,0.3)',  dot: '#f59e0b'  },
  confirmed: { label: 'Confirmed', bg: 'rgba(34,197,94,0.12)',   color: '#22c55e',  border: 'rgba(34,197,94,0.3)',   dot: '#22c55e'  },
  done:      { label: 'Done',      bg: 'rgba(99,102,241,0.12)',  color: '#818cf8',  border: 'rgba(99,102,241,0.3)',  dot: '#818cf8'  },
  cancelled: { label: 'Cancelled', bg: 'rgba(225,6,0,0.10)',     color: '#E10600',  border: 'rgba(225,6,0,0.28)',    dot: '#E10600'  },
}

/* ── Status pill (with dot, same as Applications) ── */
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

/* ── Table header cell ── */
function Th({ children }) {
  return (
    <th style={{
      padding: '11px 16px', textAlign: 'left',
      fontSize: 11, fontWeight: 700, color: 'var(--text-3)',
      textTransform: 'uppercase', letterSpacing: '0.08em',
      whiteSpace: 'nowrap', background: 'var(--surface2)',
      borderBottom: '1px solid var(--border)',
    }}>{children}</th>
  )
}
function Td({ children, style }) {
  return <td style={{ padding: '13px 16px', verticalAlign: 'middle', borderBottom: '1px solid var(--border)', ...style }}>{children}</td>
}

/* ── Meeting Row ── */
function MeetingRow({ meeting, i, onDelete, onStatusChange }) {
  const [open,       setOpen]      = useState(false)
  const [confirmDel, setConfirmDel] = useState(false)
  const [confirmAct, setConfirmAct] = useState(null) // 'confirmed' | 'cancelled' | 'done'
  const [acting,     setActing]    = useState(false)
  const [deleting,   setDeleting]  = useState(false)

  const status = meeting.status || 'pending'

  const doDelete = async (e) => {
    e.stopPropagation()
    setDeleting(true)
    await onDelete(meeting._id)
    setDeleting(false)
  }

  const doStatusChange = async (newStatus) => {
    setActing(true)
    await onStatusChange(meeting._id, newStatus)
    setActing(false)
    setConfirmAct(null)
  }

  const date = new Date(meeting.created_at).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  })
  const time = new Date(meeting.created_at).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit'
  })

  // Label/color for confirmation dialog
  const confirmCfg = {
    confirmed: { msg: '✓ Confirm this meeting request?',  bg: 'rgba(34,197,94,0.08)',  border: 'rgba(34,197,94,0.3)',  btnBg: '#22c55e', textColor: '#22c55e' },
    cancelled: { msg: '✗ Cancel & notify the requester?', bg: 'rgba(225,6,0,0.08)',     border: 'rgba(225,6,0,0.3)',   btnBg: '#E10600', textColor: '#E10600' },
    done:      { msg: '✓ Mark this meeting as Done?',     bg: 'rgba(99,102,241,0.08)', border: 'rgba(99,102,241,0.3)', btnBg: '#818cf8', textColor: '#818cf8' },
  }[confirmAct] || {}

  return (
    <>
      <tr
        style={{ background: open ? 'var(--surface2)' : 'transparent', transition: 'background 0.12s', cursor: 'pointer' }}
        onClick={() => setOpen(o => !o)}
      >
        {/* No */}
        <Td><span style={{ fontWeight: 600, color: 'var(--text-3)', fontSize: 13 }}>0{i + 1}</span></Td>
        {/* ID */}
        <Td><span style={{ fontFamily: 'monospace', fontSize: 11.5, color: 'var(--text-3)' }}>#{meeting._id.slice(-10).toUpperCase()}</span></Td>
        {/* Name */}
        <Td>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: status === 'confirmed' ? 'linear-gradient(135deg,#166534,#22c55e)'
                        : status === 'cancelled' ? 'linear-gradient(135deg,#7f1d1d,#E10600)'
                        : status === 'done'      ? 'linear-gradient(135deg,#3730a3,#818cf8)'
                        : 'linear-gradient(135deg,#E10600,#ff3520)',
              color: 'white', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontWeight: 800, fontSize: 13, flexShrink: 0,
            }}>
              {meeting.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-1)' }}>{meeting.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{meeting.email}</div>
            </div>
          </div>
        </Td>
        {/* Project Type */}
        <Td><span style={{ fontSize: 12.5, color: 'var(--text-2)', fontWeight: 500 }}>{meeting.project_type}</span></Td>
        {/* Meeting Time */}
        <Td>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-2)' }}>
            <Clock size={12} style={{ color: 'var(--text-3)' }} />
            {meeting.meeting_time}
          </div>
        </Td>
        {/* Status — pill badge (read-only, changed via action buttons) */}
        <Td onClick={e => e.stopPropagation()}>
          <StatusPill status={status} />
        </Td>
        {/* Date */}
        <Td>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-2)' }}>{date}</div>
            <div style={{ fontSize: 10, color: 'var(--text-3)' }}>{time}</div>
          </div>
        </Td>
        {/* Actions */}
        <Td style={{ cursor: 'default', minWidth: 260 }} onClick={e => e.stopPropagation()}>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>

            {/* ── Confirm / Cancel / Done action buttons ── */}
            {confirmAct ? (
              // Confirmation mini-dialog (same style as Applications)
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: confirmCfg.bg,
                border: `1px solid ${confirmCfg.border}`,
                borderRadius: 8, padding: '8px 12px',
              }}>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: confirmCfg.textColor, whiteSpace: 'nowrap' }}>
                  {confirmCfg.msg}
                </span>
                <button
                  onClick={() => doStatusChange(confirmAct)}
                  disabled={acting}
                  style={{
                    padding: '5px 14px', borderRadius: 6, border: 'none', cursor: 'pointer',
                    background: confirmCfg.btnBg, color: 'white',
                    fontSize: 12, fontWeight: 700,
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
              // Primary actions — shown when pending
              <>
                <button
                  onClick={() => setConfirmAct('confirmed')}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '6px 14px', borderRadius: 7, border: '1.5px solid rgba(34,197,94,0.35)',
                    background: 'rgba(34,197,94,0.10)', color: '#22c55e',
                    fontSize: 11, fontWeight: 800, letterSpacing: '0.03em', cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#22c55e'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#22c55e' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(34,197,94,0.10)'; e.currentTarget.style.color = '#22c55e'; e.currentTarget.style.borderColor = 'rgba(34,197,94,0.35)' }}
                >
                  <Check size={12} /> Confirm
                </button>
                <button
                  onClick={() => setConfirmAct('cancelled')}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '6px 14px', borderRadius: 7, border: '1.5px solid rgba(225,6,0,0.28)',
                    background: 'rgba(225,6,0,0.08)', color: '#E10600',
                    fontSize: 11, fontWeight: 800, letterSpacing: '0.03em', cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#E10600'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#E10600' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(225,6,0,0.08)'; e.currentTarget.style.color = '#E10600'; e.currentTarget.style.borderColor = 'rgba(225,6,0,0.28)' }}
                >
                  <X size={12} /> Cancel
                </button>
              </>

            ) : status === 'confirmed' ? (
              // Confirmed → can mark as Done or undo
              <>
                <button
                  onClick={() => setConfirmAct('done')}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '6px 14px', borderRadius: 7, border: '1.5px solid rgba(99,102,241,0.35)',
                    background: 'rgba(99,102,241,0.10)', color: '#818cf8',
                    fontSize: 11, fontWeight: 800, letterSpacing: '0.03em', cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#818cf8'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#818cf8' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(99,102,241,0.10)'; e.currentTarget.style.color = '#818cf8'; e.currentTarget.style.borderColor = 'rgba(99,102,241,0.35)' }}
                >
                  <Check size={12} /> Mark Done
                </button>
                <button
                  onClick={() => doStatusChange('pending')}
                  style={{
                    padding: '6px 12px', borderRadius: 7, background: 'var(--lift)',
                    border: '1px solid var(--border)', color: 'var(--text-3)',
                    fontSize: 11, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--text-2)'; e.currentTarget.style.color = 'var(--text-1)' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)' }}
                >
                  ↩ Undo
                </button>
              </>

            ) : (
              // Done or Cancelled — undo back to pending
              <button
                onClick={() => doStatusChange('pending')}
                style={{
                  padding: '6px 12px', borderRadius: 7, background: 'var(--lift)',
                  border: '1px solid var(--border)', color: 'var(--text-3)',
                  fontSize: 11, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--text-2)'; e.currentTarget.style.color = 'var(--text-1)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)' }}
              >
                ↩ Move to Pending
              </button>
            )}

            {/* ── Delete button ── */}
            {confirmDel ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'var(--red-bg)', border: '1px solid var(--red-mid)', borderRadius: 6, padding: '4px 8px' }}>
                <span style={{ fontSize: 11, color: 'var(--red)', fontWeight: 700 }}>Delete?</span>
                <button
                  onClick={doDelete} disabled={deleting}
                  style={{ padding: '3px 10px', background: 'var(--red)', border: 'none', color: 'white', fontSize: 11, fontWeight: 700, borderRadius: 4, cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                >
                  {deleting ? <span className="spinner" style={{ width: 10, height: 10 }} /> : 'Yes'}
                </button>
                <button onClick={e => { e.stopPropagation(); setConfirmDel(false) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex', alignItems: 'center' }}>
                  <X size={12} />
                </button>
              </div>
            ) : (
              <button
                onClick={e => { e.stopPropagation(); setConfirmDel(true) }}
                style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: '1px solid var(--border)', borderRadius: 6, cursor: 'pointer', color: 'var(--text-3)', transition: 'all 0.15s', flexShrink: 0 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--red-mid)'; e.currentTarget.style.color = 'var(--red)'; e.currentTarget.style.background = 'var(--red-bg)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)'; e.currentTarget.style.background = 'transparent' }}
              >
                <Trash2 size={12} />
              </button>
            )}

            {/* ── Expand/collapse toggle ── */}
            <button
              onClick={e => { e.stopPropagation(); setOpen(o => !o) }}
              style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--lift)', border: '1px solid var(--border)', borderRadius: 6, cursor: 'pointer', color: 'var(--text-3)', transition: 'all 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--red)'; e.currentTarget.style.color = 'var(--red)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)' }}
            >
              {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>
        </Td>
      </tr>

      {/* Expanded detail */}
      {open && (
        <tr style={{ background: 'var(--surface2)', borderBottom: '1px solid var(--border)' }}>
          <td colSpan={8} style={{ padding: '0 16px 20px 72px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20, paddingTop: 16 }}>
              {[
                [<Phone size={11} />, 'Phone', meeting.phone],
                [<Mail size={11} />, 'Email', meeting.email],
                [<Briefcase size={11} />, 'Project Type', meeting.project_type],
                [<Calendar size={11} />, 'Preferred Time', meeting.meeting_time],
                [<Clock size={11} />, 'Submitted', `${date} · ${time}`],
              ].map(([icon, label, val]) => (
                <div key={label}>
                  <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-3)', marginBottom: 5, display: 'flex', alignItems: 'center', gap: 5 }}>
                    {icon} {label}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-2)', fontWeight: 500 }}>{val}</div>
                </div>
              ))}
            </div>
            {meeting.message && (
              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-3)', marginBottom: 6 }}>Message</div>
                <p style={{ fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.7, borderLeft: '2px solid var(--red)', paddingLeft: 12, maxWidth: 700 }}>{meeting.message}</p>
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  )
}

/* ── Main Meetings Page ── */
export default function Meetings({ meetings, loading, error, onDelete, onRefresh, onStatusChange }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState('newest')

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 120, gap: 12, color: 'var(--text-2)' }}>
      <div className="spinner" /> Loading meetings...
    </div>
  )

  if (error) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, padding: 120, textAlign: 'center' }}>
      <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-1)' }}>Backend Offline</h3>
      <p style={{ fontSize: 13, color: 'var(--text-2)' }}>Start server at <code style={{ color: 'var(--red)' }}>localhost:8000</code></p>
      <button onClick={onRefresh} style={{ padding: '10px 28px', background: 'var(--red)', color: 'white', border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}>Retry</button>
    </div>
  )

  let filtered = meetings.filter(m => {
    const q = search.toLowerCase()
    return (!q || [m.name, m.email, m.project_type, m.meeting_time, m.message].some(v => (v||'').toLowerCase().includes(q)))
        && (statusFilter === 'all' || m.status === statusFilter)
  })
  filtered = [...filtered].sort((a, b) =>
    sort === 'newest' ? new Date(b.created_at) - new Date(a.created_at) :
    sort === 'oldest' ? new Date(a.created_at) - new Date(b.created_at) :
    a.name.localeCompare(b.name)
  )

  const counts = {
    pending:   meetings.filter(m => !m.status || m.status === 'pending').length,
    confirmed: meetings.filter(m => m.status === 'confirmed').length,
    done:      meetings.filter(m => m.status === 'done').length,
    cancelled: meetings.filter(m => m.status === 'cancelled').length,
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
          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-1)', letterSpacing: '-0.02em' }}>Meeting Requests</h1>
          <p style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 3 }}>
            {filtered.length} of {meetings.length} requests
          </p>
        </div>
        <button onClick={onRefresh} style={{ ...inputStyle, padding: '8px 18px', cursor: 'pointer', fontSize: 12, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>↻ Refresh</button>
      </div>

      {/* Stat pills — clickable filters (same as Applications) */}
      <div style={{ display: 'flex', gap: 12 }}>
        {[
          { label: 'Total',     val: meetings.length,    color: 'var(--text-1)', key: 'all'       },
          { label: 'Pending',   val: counts.pending,     color: '#f59e0b',       key: 'pending'   },
          { label: 'Confirmed', val: counts.confirmed,   color: '#22c55e',       key: 'confirmed' },
          { label: 'Done',      val: counts.done,        color: '#818cf8',       key: 'done'      },
          { label: 'Cancelled', val: counts.cancelled,   color: '#E10600',       key: 'cancelled' },
        ].map(s => (
          <button
            key={s.key}
            onClick={() => setStatusFilter(s.key)}
            style={{
              background: statusFilter === s.key ? 'var(--surface2)' : 'var(--surface)',
              border: `1px solid ${statusFilter === s.key ? 'var(--border2)' : 'var(--border)'}`,
              borderRadius: 10, padding: '12px 20px', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', gap: 4, minWidth: 100,
              transition: 'all 0.15s', textAlign: 'left',
            }}
          >
            <span style={{ fontSize: 24, fontWeight: 800, color: s.color, letterSpacing: '-0.03em' }}>{s.val}</span>
            <span style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{s.label}</span>
          </button>
        ))}
      </div>

      {/* Card */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', overflow: 'hidden' }}>
        {/* Toolbar */}
        <div style={{ display: 'flex', gap: 10, padding: '14px 18px', borderBottom: '1px solid var(--border)', alignItems: 'center', flexWrap: 'wrap', background: 'var(--surface2)' }}>
          <div style={{ flex: 1, minWidth: 200, position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, color: 'var(--text-3)', pointerEvents: 'none' }} />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, email, project..."
              style={{ ...inputStyle, width: '100%', padding: '8px 10px 8px 32px' }}
            />
            {search && (
              <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex', alignItems: 'center' }}>
                <X size={13} />
              </button>
            )}
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ ...inputStyle, padding: '8px 12px', cursor: 'pointer' }}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="done">Done</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select value={sort} onChange={e => setSort(e.target.value)} style={{ ...inputStyle, padding: '8px 12px', cursor: 'pointer' }}>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="name">A → Z</option>
          </select>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <Th>No</Th><Th>ID</Th><Th>Name</Th><Th>Project</Th>
                <Th>Meeting Time</Th><Th>Status</Th><Th>Submitted</Th><Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0
                ? <tr><td colSpan={8} style={{ padding: '60px', textAlign: 'center', color: 'var(--text-3)', fontSize: 13 }}>No meeting requests found</td></tr>
                : filtered.map((m, i) => (
                    <MeetingRow key={m._id} meeting={m} i={i} onDelete={onDelete} onStatusChange={onStatusChange} />
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
