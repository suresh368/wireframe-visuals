import { useState } from 'react'
import { TrendingUp, TrendingDown, MoreHorizontal, ChevronDown, FileText, ExternalLink, Clock, Calendar, Phone } from 'lucide-react'
import ScrollReveal from './ScrollReveal'

/* ── Stat Card ── */
function StatCard({ label, value, change, period, positive }) {
  return (
    <div style={{
      background:'var(--surface)', borderRadius:'var(--radius)',
      border:'1px solid var(--border)', boxShadow:'var(--shadow)',
      padding:'22px 24px', display:'flex', flexDirection:'column', gap:12,
    }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <span style={{ fontSize:13, fontWeight:600, color:'var(--text-2)' }}>{label}</span>
        <div style={{
          display:'flex', alignItems:'center', gap:4, padding:'3px 10px',
          border:'1px solid var(--border)', borderRadius:20, cursor:'pointer',
          fontSize:11, fontWeight:500, color:'var(--text-3)', background:'var(--lift)',
        }}>
          {period} <ChevronDown size={11} />
        </div>
      </div>
      <div style={{ fontSize:40, fontWeight:800, letterSpacing:'-0.04em', color:'var(--text-1)', lineHeight:1 }}>
        {value}
      </div>
      {change != null && (
        <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:12 }}>
          <span style={{ display:'flex', alignItems:'center', gap:3, color: positive ? 'var(--green)' : 'var(--red)', fontWeight:600 }}>
            {positive ? <TrendingUp size={13}/> : <TrendingDown size={13}/>}
            {change}
          </span>
          <span style={{ color:'var(--text-3)' }}>vs last week</span>
        </div>
      )}
    </div>
  )
}

/* ── 7-Day SVG Area Chart ── */
function WeeklyChart({ data, title, itemName, color = '#E10600', gradId }) {
  const [hovered, setHovered] = useState(null)

  // Build last-7-days buckets
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const ds = d.toDateString()
    return {
      label: i === 6 ? 'Today'
           : i === 5 ? 'Yesterday'
           : d.toLocaleDateString('en-IN', { weekday:'short' }),
      date:  d,
      count: data.filter(a => new Date(a.created_at).toDateString() === ds).length,
    }
  })

  const W = 560, H = 140
  const pad = { t:16, r:20, b:36, l:36 }
  const cw = W - pad.l - pad.r
  const ch = H - pad.t - pad.b
  const maxVal = Math.max(...days.map(d => d.count), 1)

  const pt = (i, { count }) => ({
    x: pad.l + (i / (days.length - 1)) * cw,
    y: pad.t + (1 - count / maxVal) * ch,
  })

  const pts = days.map((d, i) => ({ ...pt(i, d), ...d }))
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ')
  const areaPath = linePath
    + ` L${pts[pts.length-1].x},${pad.t + ch} L${pts[0].x},${pad.t + ch} Z`

  const total  = days.reduce((s, d) => s + d.count, 0)

  return (
    <div style={{
      background:'var(--surface)', border:'1px solid var(--border)',
      borderRadius:'var(--radius)', boxShadow:'var(--shadow)',
      padding:'20px 24px', display:'flex', flexDirection:'column', gap:16,
    }}>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:4 }}>
            <p style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.15em', color:'var(--text-3)' }}>{title}</p>
          </div>
          <div style={{ display:'flex', alignItems:'center' }}>
            <ScrollReveal
              baseOpacity={0.1}
              enableBlur={true}
              baseRotation={0}
              blurStrength={3}
              textClassName="override"
            >
              <span style={{ fontSize:22, fontWeight:800, color:'var(--text-1)', letterSpacing:'-0.03em' }}>Last 7 Days</span>
            </ScrollReveal>
            <span style={{ fontSize:13, fontWeight:500, color:'var(--text-3)', marginLeft:10 }}>
              {total} total
            </span>
          </div>
        </div>
        {hovered && (
          <div style={{
            background:'var(--lift)', border:'1px solid var(--border)',
            borderRadius:8, padding:'8px 14px', textAlign:'right',
            animation:'fadeUp 0.15s ease forwards',
          }}>
            <p style={{ fontSize:10, color:'var(--text-3)', textTransform:'uppercase', letterSpacing:'1px', marginBottom:2 }}>{hovered.label}</p>
            <p style={{ fontSize:18, fontWeight:800, color: hovered.count > 0 ? color : 'var(--text-3)' }}>
              {hovered.count} {hovered.count === 1 ? itemName : itemName + 's'}
            </p>
          </div>
        )}
      </div>

      {/* SVG Chart */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width:'100%', height:'auto', overflow:'visible' }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0"    />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map(r => {
          const y = pad.t + r * ch
          const val = Math.round((1 - r) * maxVal)
          return (
            <g key={r}>
              <line x1={pad.l} y1={y} x2={W - pad.r} y2={y}
                stroke="rgba(255,255,255,0.04)" strokeWidth={1} />
              {val > 0 && (
                <text x={pad.l - 6} y={y + 4} textAnchor="end"
                  fontSize={9} fill="rgba(255,255,255,0.25)">{val}</text>
              )}
            </g>
          )
        })}

        {/* Area fill */}
        <path d={areaPath} fill={`url(#${gradId})`} />

        {/* Line */}
        <path d={linePath} fill="none" stroke={color} strokeWidth={2}
          strokeLinejoin="round" strokeLinecap="round" />

        {/* Data points + labels */}
        {pts.map((p, i) => (
          <g key={i}>
            {/* Day label */}
            <text x={p.x} y={H - pad.b + 18} textAnchor="middle"
              fontSize={10} fill={hovered?.label === p.label ? color : 'rgba(255,255,255,0.35)'}>
              {p.label}
            </text>
            {/* Vertical hover trigger */}
            <rect
              x={p.x - 20} y={0} width={40} height={H}
              fill="transparent" style={{ cursor:'crosshair' }}
              onMouseEnter={() => setHovered(p)}
              onMouseLeave={() => setHovered(null)}
            />
            {/* Dot */}
            <circle cx={p.x} cy={p.y} r={hovered?.label === p.label ? 5 : 3}
              fill={p.count > 0 ? color : 'rgba(255,255,255,0.15)'}
              stroke="var(--surface)" strokeWidth={2}
              style={{ transition:'r 0.1s' }} />
            {/* Value label above dot */}
            {p.count > 0 && (
              <text x={p.x} y={p.y - 9} textAnchor="middle"
                fontSize={10} fontWeight="700"
                fill={hovered?.label === p.label ? '#fff' : 'rgba(255,255,255,0.45)'}>
                {p.count}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  )
}

/* ── Overview Panel Detail Modal ── */
function DetailModal({ title, items, onClose, applications }) {
  const total = items.reduce((s, i) => s + i.count, 0)
  const colors = ['var(--red)', 'var(--amber)', 'var(--green)', 'var(--blue)', 'var(--text-2)']

  // For Activity section: show timeline of recent 5 apps
  const isActivity = title === 'Activity'
  const recentApps = isActivity
    ? [...applications].sort((a,b) => new Date(b.created_at)-new Date(a.created_at)).slice(0,5)
    : []

  return (
    <div
      onClick={onClose}
      style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', zIndex:300, display:'flex', alignItems:'center', justifyContent:'center', padding:24, animation:'fadeUp 0.18s ease forwards' }}
    >
      <div onClick={e => e.stopPropagation()} style={{
        background:'var(--surface)', border:'1px solid var(--border)',
        borderRadius:16, width:'100%', maxWidth:420,
        boxShadow:'0 24px 80px rgba(0,0,0,0.6)', overflow:'hidden',
      }}>
        {/* Header */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'16px 20px', borderBottom:'1px solid var(--border)' }}>
          <span style={{ fontSize:14, fontWeight:700, color:'var(--text-1)' }}>{title} — Breakdown</span>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-3)', display:'flex' }}>
            <MoreHorizontal size={16} style={{ display:'none' }} />
            <span style={{ fontSize:18, lineHeight:1, color:'var(--text-3)' }}>✕</span>
          </button>
        </div>

        {/* Content */}
        <div style={{ padding:'16px 20px', display:'flex', flexDirection:'column', gap:14 }}>
          {isActivity ? (
            <>
              <p style={{ fontSize:11, color:'var(--text-3)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em' }}>Recent Applications</p>
              {recentApps.map((app, i) => (
                <div key={app._id} style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ width:28, height:28, borderRadius:'50%', background:'var(--red)', color:'white', fontSize:11, fontWeight:800, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    {app.name.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex:1 }}>
                    <p style={{ fontSize:12.5, fontWeight:600, color:'var(--text-1)' }}>{app.name}</p>
                    <p style={{ fontSize:11, color:'var(--text-3)' }}>{app.role} · {app.location}</p>
                  </div>
                  <span style={{ fontSize:10.5, color:'var(--text-3)' }}>
                    {new Date(app.created_at).toLocaleDateString('en-IN', { day:'2-digit', month:'short' })}
                  </span>
                </div>
              ))}
              <div style={{ marginTop:4, padding:'10px 14px', background:'var(--surface2)', borderRadius:8, display:'flex', justifyContent:'space-between' }}>
                <span style={{ fontSize:12, color:'var(--text-2)' }}>Total Applications</span>
                <span style={{ fontSize:12, fontWeight:700, color:'var(--text-1)' }}>{applications.length}</span>
              </div>
            </>
          ) : (
            <>
              <p style={{ fontSize:11, color:'var(--text-3)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em' }}>Distribution ({total} total)</p>
              {items.map((item, i) => {
                const pct = total > 0 ? Math.round((item.count / total) * 100) : 0
                return (
                  <div key={i}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                      <span style={{ fontSize:12.5, fontWeight:500, color:'var(--text-1)' }}>{item.label}</span>
                      <span style={{ fontSize:12, color:'var(--text-3)' }}>{item.count} ({pct}%)</span>
                    </div>
                    <div style={{ height:6, background:'var(--lift)', borderRadius:3, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${pct}%`, background: colors[i] || 'var(--red)', borderRadius:3, transition:'width 0.6s ease' }} />
                    </div>
                  </div>
                )
              })}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/* ── System Overview Panel ── */
function OverviewPanel({ applications }) {
  const [openModal, setOpenModal] = useState(null)

  const roles = applications.reduce((a,x) => { a[x.role]=(a[x.role]||0)+1; return a }, {})
  const topRoles = Object.entries(roles).sort((a,b)=>b[1]-a[1]).slice(0,3)
  const locs = applications.reduce((a,x)=>{ a[x.location]=(a[x.location]||0)+1; return a },{})
  const topLocs = Object.entries(locs).sort((a,b)=>b[1]-a[1]).slice(0,3)
  const thisWeek = applications.filter(a=>(new Date()-new Date(a.created_at))<604800000)

  const sections = [
    { key:'roles',     title:`Roles (${Object.keys(roles).length})`,    items: topRoles.map(([r,c],i)=>({ label:r, count:c, color:['var(--red)','var(--amber)','var(--green)'][i] })) },
    { key:'locations', title:`Locations (${Object.keys(locs).length})`, items: topLocs.map(([l,c])=>({ label:l, count:c, color:'var(--blue)' })) },
    { key:'activity',  title:'Activity', items:[{ label:'This week', count:thisWeek.length, color:'var(--green)' },{ label:'Total', count:applications.length, color:'var(--text-2)' }] },
  ]

  return (
    <>
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'var(--radius)', boxShadow:'var(--shadow)', display:'flex', flexDirection:'column', gridRow:'span 2' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 20px', borderBottom:'1px solid var(--border)' }}>
          <ScrollReveal
            baseOpacity={0.1}
            enableBlur={true}
            baseRotation={0}
            blurStrength={3}
          >
            <span style={{ fontSize:14, fontWeight:700, color:'var(--text-1)' }}>System Overview</span>
          </ScrollReveal>
          <MoreHorizontal size={16} style={{ color:'var(--text-3)', cursor:'pointer' }} />
        </div>
        {sections.map((sec, si) => (
          <div key={si} style={{ padding:'16px 20px', borderBottom: si<sections.length-1 ? '1px solid var(--border)' : 'none' }}>
            <p style={{ fontSize:12, fontWeight:600, color:'var(--text-2)', marginBottom:10 }}>{sec.title}</p>
            {sec.items.map((item,ii)=>(
              <div key={ii} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: ii<sec.items.length-1 ? 8 : 0 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div style={{ width:8, height:8, borderRadius:'50%', background:item.color, flexShrink:0 }} />
                  <span style={{ fontSize:12, color:'var(--text-2)', fontWeight:500 }}>{item.label}</span>
                </div>
                <span style={{ fontSize:12, fontWeight:700, color:'var(--text-1)' }}>{item.count}</span>
              </div>
            ))}
            <button
              onClick={() => setOpenModal(sec)}
              style={{ marginTop:12, fontSize:11, fontWeight:700, color:'var(--text-2)', background:'var(--lift)', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', padding:'6px 14px', cursor:'pointer', width:'100%', transition:'all 0.15s' }}
              onMouseEnter={e=>{ e.currentTarget.style.borderColor='var(--red)'; e.currentTarget.style.color='var(--red)' }}
              onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text-2)' }}
            >View Details</button>
          </div>
        ))}
      </div>

      {/* Detail modal */}
      {openModal && (
        <DetailModal
          title={openModal.title}
          items={openModal.items}
          applications={applications}
          onClose={() => setOpenModal(null)}
        />
      )}
    </>
  )
}


/* ── Table helpers ── */
function Th({ children }) {
  return (
    <th style={{
      padding:'11px 16px', textAlign:'left', fontSize:11, fontWeight:700,
      color:'var(--text-3)', textTransform:'uppercase', letterSpacing:'0.08em',
      whiteSpace:'nowrap', background:'var(--surface2)', borderBottom:'1px solid var(--border)',
    }}>{children}</th>
  )
}
function Td({ children }) {
  return <td style={{ padding:'12px 16px', verticalAlign:'middle', borderBottom:'1px solid var(--border)' }}>{children}</td>
}

/* ── Recent Applications Table ── */
function AppTable({ applications, onNavigate }) {
  const [selected, setSelected] = useState([])
  const recent = [...applications].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,6)

  const toggleAll = () => setSelected(s => s.length===recent.length ? [] : recent.map(a=>a._id))
  const toggle    = id => setSelected(s => s.includes(id) ? s.filter(x=>x!==id) : [...s,id])

  const getExp = (exp) => {
    const n = parseFloat(exp)
    if (n < 2) return { label:'Junior',    cls:'badge--blue'  }
    if (n < 5) return { label:'Mid-Level', cls:'badge--amber' }
    return            { label:'Senior',    cls:'badge--green' }
  }

  return (
    <div style={{
      background:'var(--surface)', border:'1px solid var(--border)',
      borderRadius:'var(--radius)', boxShadow:'var(--shadow)', overflow:'hidden',
    }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 20px', borderBottom:'1px solid var(--border)' }}>
        <ScrollReveal
            baseOpacity={0.1}
            enableBlur={true}
            baseRotation={0}
            blurStrength={3}
        >
          <span style={{ fontSize:15, fontWeight:700, color:'var(--text-1)' }}>Recent Applications</span>
        </ScrollReveal>
        <button onClick={() => onNavigate('applications')}
          style={{ fontSize:11, fontWeight:700, color:'var(--text-2)', background:'var(--lift)', border:'1px solid var(--border)', borderRadius:6, padding:'6px 14px', cursor:'pointer', transition:'all 0.15s', letterSpacing:'0.05em', textTransform:'uppercase' }}
          onMouseEnter={e=>{ e.currentTarget.style.borderColor='var(--red)'; e.currentTarget.style.color='var(--red)' }}
          onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text-2)' }}>
          View All →
        </button>
      </div>
      <table style={{ width:'100%', borderCollapse:'collapse' }}>
        <thead>
          <tr>
            <Th><input type="checkbox" checked={selected.length===recent.length&&recent.length>0} onChange={toggleAll} style={{ cursor:'pointer', accentColor:'var(--red)' }} /></Th>
            <Th>No</Th><Th>ID</Th><Th>Name</Th><Th>Role</Th><Th>Experience</Th><Th>Date</Th><Th>Action</Th>
          </tr>
        </thead>
        <tbody>
          {recent.length === 0
            ? <tr><td colSpan={8} style={{ padding:40, textAlign:'center', color:'var(--text-3)', fontSize:13 }}>No applications yet</td></tr>
            : recent.map((app, i) => {
              const exp = getExp(app.experience)
              const isSel = selected.includes(app._id)
              return (
                <tr key={app._id} style={{ background: isSel ? 'rgba(225,6,0,0.04)' : 'transparent', transition:'background 0.1s' }}>
                  <Td><input type="checkbox" checked={isSel} onChange={()=>toggle(app._id)} style={{ cursor:'pointer', accentColor:'var(--red)' }} /></Td>
                  <Td><span style={{ fontWeight:600, color:'var(--text-3)', fontSize:13 }}>0{i+1}</span></Td>
                  <Td><span style={{ fontFamily:'monospace', fontSize:11.5, color:'var(--text-3)' }}>#{app._id.slice(-10).toUpperCase()}</span></Td>
                  <Td>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div style={{ width:30, height:30, borderRadius:'50%', background:'var(--red)', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:12, flexShrink:0 }}>
                        {app.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight:600, fontSize:13, color:'var(--text-1)' }}>{app.name}</div>
                        <div style={{ fontSize:11, color:'var(--text-3)' }}>{app.location}</div>
                      </div>
                    </div>
                  </Td>
                  <Td><span style={{ fontSize:12.5, color:'var(--text-2)', fontWeight:500 }}>{app.role}</span></Td>
                  <Td><span className={`badge ${exp.cls}`}>{app.experience} yrs · {exp.label}</span></Td>
                  <Td><span style={{ fontSize:12, color:'var(--text-3)' }}>{new Date(app.created_at).toLocaleDateString('en-IN',{day:'2-digit',month:'2-digit',year:'numeric'}).replace(/\//g,'-')}</span></Td>
                  <Td>
                    <div style={{ display:'flex', gap:6 }}>
                      <a href={`http://localhost:8000/resume/${app.resume}`} target="_blank" rel="noreferrer"
                        style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'5px 12px', borderRadius:6, background:'var(--surface2)', border:'1px solid var(--border2)', color:'var(--text-1)', fontSize:11, fontWeight:700, textDecoration:'none' }}
                        onMouseEnter={e=>{ e.currentTarget.style.borderColor='var(--text-3)' }}
                        onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--border2)' }}
                      ><FileText size={11}/> Resume</a>
                      <a href={app.portfolio} target="_blank" rel="noreferrer"
                        style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'5px 12px', borderRadius:6, background:'var(--red)', color:'white', fontSize:11, fontWeight:700, textDecoration:'none' }}
                      ><ExternalLink size={11}/> Portfolio</a>
                    </div>
                  </Td>
                </tr>
              )
            })
          }
        </tbody>
      </table>
    </div>
  )
}

// ── Status pill for meetings (inline) ───────────────────────────────────────
const MTG_STATUS = {
  pending:   { label: 'Pending',   bg: 'rgba(245,158,11,0.12)', color: '#f59e0b',  dot: '#f59e0b'  },
  confirmed: { label: 'Confirmed', bg: 'rgba(34,197,94,0.12)',  color: '#22c55e',  dot: '#22c55e'  },
  done:      { label: 'Done',      bg: 'rgba(99,102,241,0.12)', color: '#818cf8',  dot: '#818cf8'  },
  cancelled: { label: 'Cancelled', bg: 'rgba(225,6,0,0.10)',    color: '#E10600',  dot: '#E10600'  },
}
function MtgPill({ status }) {
  const cfg = MTG_STATUS[status] || MTG_STATUS.pending
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      fontSize: 10, fontWeight: 700, padding: '3px 9px',
      borderRadius: 20, background: cfg.bg, color: cfg.color, whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: cfg.dot }} />
      {cfg.label}
    </span>
  )
}

/* ── Recent Meetings Table ── */
function MeetingsTable({ meetings, onNavigate }) {
  const recent = [...meetings]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5)

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', overflow: 'hidden',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 20px', borderBottom: '1px solid var(--border)' }}>
        <ScrollReveal baseOpacity={0.1} enableBlur blurStrength={3} baseRotation={0}>
          <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-1)' }}>Recent Meeting Requests</span>
        </ScrollReveal>
        <button
          onClick={() => onNavigate('meetings')}
          style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-2)', background: 'var(--lift)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 14px', cursor: 'pointer', transition: 'all 0.15s', letterSpacing: '0.05em', textTransform: 'uppercase' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--red)'; e.currentTarget.style.color = 'var(--red)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)' }}
        >
          View All →
        </button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <Th>No</Th><Th>Name</Th><Th>Project</Th><Th>Preferred Time</Th><Th>Status</Th><Th>Submitted</Th>
          </tr>
        </thead>
        <tbody>
          {recent.length === 0
            ? <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: 'var(--text-3)', fontSize: 13 }}>No meeting requests yet</td></tr>
            : recent.map((m, i) => (
              <tr key={m._id} style={{ transition: 'background 0.1s' }}>
                <Td><span style={{ fontWeight: 600, color: 'var(--text-3)', fontSize: 13 }}>0{i + 1}</span></Td>
                <Td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                      background: m.status === 'confirmed' ? 'linear-gradient(135deg,#166534,#22c55e)'
                               : m.status === 'cancelled' ? 'linear-gradient(135deg,#7f1d1d,#E10600)'
                               : m.status === 'done'      ? 'linear-gradient(135deg,#3730a3,#818cf8)'
                               : 'linear-gradient(135deg,#E10600,#ff3520)',
                      color: 'white', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontWeight: 800, fontSize: 12,
                    }}>
                      {m.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 12.5, color: 'var(--text-1)' }}>{m.name}</div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-3)' }}>{m.email}</div>
                    </div>
                  </div>
                </Td>
                <Td><span style={{ fontSize: 12, color: 'var(--text-2)', fontWeight: 500 }}>{m.project_type}</span></Td>
                <Td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-2)' }}>
                    <Clock size={11} style={{ color: 'var(--text-3)' }} />
                    {m.meeting_time}
                  </div>
                </Td>
                <Td><MtgPill status={m.status || 'pending'} /></Td>
                <Td>
                  <span style={{ fontSize: 11.5, color: 'var(--text-3)' }}>
                    {new Date(m.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                </Td>
              </tr>
            ))
          }
        </tbody>
      </table>
    </div>
  )
}

/* ── Main Dashboard ── */
export default function Dashboard({ applications, loading, error, meetings = [], meetingsLoading, onNavigate }) {
  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:120, gap:12, color:'var(--text-2)' }}>
      <div className="spinner" /> <span style={{ fontSize:13 }}>Loading dashboard...</span>
    </div>
  )

  if (error) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:120, gap:16, textAlign:'center' }}>
      <div style={{ width:48, height:48, borderRadius:'50%', background:'var(--red-bg)', border:'1px solid var(--red-mid)', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--red)', fontSize:22, fontWeight:800 }}>!</div>
      <h3 style={{ fontSize:17, fontWeight:700, color:'var(--text-1)' }}>Backend Offline</h3>
      <p style={{ fontSize:13, color:'var(--text-2)', maxWidth:340 }}>Start the server at <code style={{ color:'var(--red)', fontFamily:'monospace' }}>localhost:8000</code> and refresh.</p>
    </div>
  )

  const total    = applications.length
  const thisWeek = applications.filter(a=>(new Date()-new Date(a.created_at))<604800000).length
  const roles    = new Set(applications.map(a=>a.role)).size
  const prevWeek = applications.filter(a=>{ const d=new Date()-new Date(a.created_at); return d>=604800000&&d<1209600000 }).length
  const changePct = prevWeek > 0 ? Math.round(((thisWeek-prevWeek)/prevWeek)*100) : null

  // Meeting stats
  const totalMtg     = meetings.length
  const pendingMtg   = meetings.filter(m => !m.status || m.status === 'pending').length
  const confirmedMtg = meetings.filter(m => m.status === 'confirmed').length
  const todayMtg     = meetings.filter(m => new Date(m.created_at).toDateString() === new Date().toDateString()).length

  return (
    <div className="fade-up" style={{ display:'flex', flexDirection:'column', gap:16 }}>
      {/* ── Stat cards + Overview (2-row grid) ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 300px', gridTemplateRows:'auto auto', gap:16, alignItems:'start' }}>
        {/* Row 1: Stat cards */}
        <StatCard label="Total Applications" value={total}    period="Weekly" change={changePct!=null?`${Math.abs(changePct)}%`:null} positive={changePct>=0} />
        <StatCard label="Active Roles"        value={roles}    period="Weekly" />
        <StatCard label="This Week"           value={thisWeek} period="Today"  change={changePct!=null?`${Math.abs(changePct)}%`:null} positive={changePct>=0} />

        {/* Overview panel spans 2 rows */}
        <div style={{ gridColumn:4, gridRow:'1 / 3' }}>
          <OverviewPanel applications={applications} />
        </div>

        {/* Row 2: Weekly charts span first 3 cols */}
        <div style={{ gridColumn:'1 / 4', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <WeeklyChart data={applications} title="Application Trend" itemName="applicant" gradId="wv-app-grad" color="#E10600" />
          <WeeklyChart data={meetings} title="Meeting Trend" itemName="meeting" gradId="wv-mtg-grad" color="#f59e0b" />
        </div>
      </div>

      {/* ── Meeting stat cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {[
          { label: 'Total Meetings',   value: totalMtg,     color: 'var(--text-1)', nav: 'meetings' },
          { label: 'Pending',          value: pendingMtg,   color: '#f59e0b',       nav: 'meetings' },
          { label: 'Confirmed',        value: confirmedMtg, color: '#22c55e',       nav: 'meetings' },
          { label: 'Received Today',   value: todayMtg,     color: 'var(--red)',    nav: 'meetings' },
        ].map(s => (
          <button
            key={s.label}
            onClick={() => onNavigate(s.nav)}
            style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)',
              padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 8,
              cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border2)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none' }}
          >
            <span style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.04em', color: s.color, lineHeight: 1 }}>{s.value}</span>
            <span style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{s.label}</span>
          </button>
        ))}
      </div>

      {/* ── Recent tables (Applications + Meetings side by side or stacked) ── */}
      <AppTable applications={applications} onNavigate={onNavigate} />
      <MeetingsTable meetings={meetings} onNavigate={onNavigate} />
    </div>
  )
}
