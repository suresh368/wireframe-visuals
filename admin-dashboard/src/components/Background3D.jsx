import { useEffect, useRef } from 'react'

/* ─────────────────────────────────────────────────────────
   3D Background — rotating icosahedra + particle network
   Canvas sits on TOP of everything (z-index 100) with
   pointer-events: none. CSS opacity handles translucency.
───────────────────────────────────────────────────────── */

const PHI = (1 + Math.sqrt(5)) / 2
const ICO_VERTS = [
  [ 0,  1,  PHI], [ 0, -1,  PHI], [ 0,  1, -PHI], [ 0, -1, -PHI],
  [ 1,  PHI,  0], [-1,  PHI,  0], [ 1, -PHI,  0], [-1, -PHI,  0],
  [ PHI, 0,  1], [-PHI,  0,  1], [ PHI,  0, -1], [-PHI,  0, -1],
]
const ICO_EDGES = [
  [0,1],[0,4],[0,5],[0,8],[0,9],
  [1,6],[1,7],[1,8],[1,9],
  [2,3],[2,4],[2,5],[2,10],[2,11],
  [3,6],[3,7],[3,10],[3,11],
  [4,5],[4,8],[4,10],
  [5,9],[5,11],
  [6,7],[6,8],[6,10],
  [7,9],[7,11],
  [8,10],[9,11],
]

const rotY = (x, y, z, a) => [x*Math.cos(a)+z*Math.sin(a), y, -x*Math.sin(a)+z*Math.cos(a)]
const rotX = (x, y, z, a) => [x, y*Math.cos(a)-z*Math.sin(a), y*Math.sin(a)+z*Math.cos(a)]

export default function Background3D() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animId, t = 0

    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    /* ── Particles ── */
    const particles = Array.from({ length: 65 }, () => ({
      x:  (Math.random()-0.5) * 1.8,
      y:  (Math.random()-0.5) * 1.8,
      z:  (Math.random()-0.5) * 1.8,
      vx: (Math.random()-0.5) * 0.0006,
      vy: (Math.random()-0.5) * 0.0006,
      vz: (Math.random()-0.5) * 0.0006,
    }))

    const drawIco = (cx, cy, R, speed, phase, lineAlpha, dotAlpha) => {
      const W = canvas.width, H = canvas.height
      const fov = 900
      const verts = ICO_VERTS.map(([x, y, z]) => {
        let [rx, ry, rz] = rotY(x, y, z, t * speed + phase)
        ;[rx, ry, rz] = rotX(rx, ry, rz, t * speed * 0.6 + phase)
        const pz = rz * R + fov
        return {
          sx: cx + (rx * R / pz) * fov,
          sy: cy + (ry * R / pz) * fov,
          d:  Math.max(0.3, fov / pz),
        }
      })

      // Edges
      ICO_EDGES.forEach(([a, b]) => {
        const v1 = verts[a], v2 = verts[b]
        const d = (v1.d + v2.d) / 2
        ctx.beginPath()
        ctx.moveTo(v1.sx, v1.sy)
        ctx.lineTo(v2.sx, v2.sy)
        ctx.strokeStyle = `rgba(225,6,0,${(lineAlpha * d).toFixed(3)})`
        ctx.lineWidth = 1.2
        ctx.stroke()
      })

      // Vertices
      verts.forEach(v => {
        // Glow halo
        const grd = ctx.createRadialGradient(v.sx, v.sy, 0, v.sx, v.sy, v.d * 10)
        grd.addColorStop(0, `rgba(225,6,0,${(dotAlpha * v.d * 0.6).toFixed(3)})`)
        grd.addColorStop(1, 'rgba(225,6,0,0)')
        ctx.beginPath()
        ctx.arc(v.sx, v.sy, v.d * 10, 0, Math.PI * 2)
        ctx.fillStyle = grd
        ctx.fill()
        // Solid dot
        ctx.beginPath()
        ctx.arc(v.sx, v.sy, v.d * 2.5, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,80,60,${(dotAlpha * v.d).toFixed(3)})`
        ctx.fill()
      })
    }

    const draw = () => {
      const W = canvas.width, H = canvas.height
      ctx.clearRect(0, 0, W, H)
      t += 0.004

      /* ── Large icosahedron — right background ── */
      drawIco(W * 0.82, H * 0.40, Math.min(W,H)*0.21, 0.55, 0, 0.55, 0.70)

      /* ── Small icosahedron — lower left ── */
      drawIco(W * 0.10, H * 0.68, Math.min(W,H)*0.09, -0.40, 1.2, 0.40, 0.55)

      /* ── Medium icosahedron — top left, very faint ── */
      drawIco(W * 0.22, H * 0.18, Math.min(W,H)*0.12, 0.30, 2.5, 0.25, 0.35)

      /* ── Particle network ── */
      const FOV = 520
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.z += p.vz
        if (Math.abs(p.x) > 0.9) p.vx *= -1
        if (Math.abs(p.y) > 0.9) p.vy *= -1
        if (Math.abs(p.z) > 0.9) p.vz *= -1
      })

      const proj = particles.map(p => {
        const pz = p.z + 2.1
        return {
          sx: W*0.5 + (p.x/pz)*FOV*(W/H)*0.75,
          sy: H*0.5 + (p.y/pz)*FOV*0.65,
          d:  Math.max(0.2, FOV/pz/FOV),
        }
      })

      // Connection lines
      for (let i = 0; i < proj.length; i++) {
        for (let j = i+1; j < proj.length; j++) {
          const dx = proj[i].sx - proj[j].sx
          const dy = proj[i].sy - proj[j].sy
          const dist = Math.sqrt(dx*dx+dy*dy)
          if (dist < 130) {
            const alpha = (1 - dist/130) * 0.35
            ctx.beginPath()
            ctx.moveTo(proj[i].sx, proj[i].sy)
            ctx.lineTo(proj[j].sx, proj[j].sy)
            ctx.strokeStyle = `rgba(180,180,210,${alpha.toFixed(3)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      }

      // Particle dots
      proj.forEach(p => {
        ctx.beginPath()
        ctx.arc(p.sx, p.sy, 1.6, 0, Math.PI*2)
        ctx.fillStyle = `rgba(200,200,240,${(p.d * 0.6).toFixed(3)})`
        ctx.fill()
      })

      animId = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 100,          /* on top of everything */
        opacity: 0.18,        /* CSS translucency — change to taste (0.1 = subtle, 0.25 = bolder) */
      }}
    />
  )
}
