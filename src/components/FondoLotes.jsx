import { useMemo } from 'react'

// Fondo de la intro: una grilla de lotes con la misma lógica del logo
// (un lote se parte en una franja y dos parcelas). Aparece en onda desde el centro
// cuando el logo termina de armarse; algunas parcelas tienen un sensor que titila.

const W = 1600
const H = 1000
const CELDA = 200
const GAP = 14

// Generador pseudoaleatorio con semilla: el dibujo es siempre el mismo
function azar(semilla) {
  let s = semilla
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function generarLotes() {
  const r = azar(7)
  const lotes = []
  for (let cy = 0; cy < H / CELDA; cy++) {
    for (let cx = 0; cx < W / CELDA; cx++) {
      const x = cx * CELDA + GAP / 2
      const y = cy * CELDA + GAP / 2
      const t = CELDA - GAP
      const tipo = r()
      if (tipo < 0.35) {
        lotes.push([x, y, t, t])
      } else if (tipo < 0.65) {
        // dos rectángulos
        const corte = t * (0.3 + r() * 0.2)
        lotes.push([x, y, corte, t], [x + corte + GAP, y, t - corte - GAP, t])
      } else {
        // como el logo: una franja y dos parcelas
        const corte = t * 0.31
        const mitad = (t - GAP) / 2
        lotes.push([x, y, corte, t], [x + corte + GAP, y, t - corte - GAP, mitad], [x + corte + GAP, y + mitad + GAP, t - corte - GAP, mitad])
      }
    }
  }
  const cx = W / 2
  const cy = H / 2
  const maxD = Math.hypot(cx, cy)
  return lotes.map(([x, y, w, h], i) => {
    const d = Math.hypot(x + w / 2 - cx, y + h / 2 - cy) / maxD
    return { x, y, w, h, demora: d * 1.1, sensor: r() < 0.12 && d > 0.35, id: i, d }
  })
}

export default function FondoLotes() {
  const lotes = useMemo(generarLotes, [])
  return (
    <svg className="fondo-lotes" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="fl-desvanecer" cx="50%" cy="46%" r="60%">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.28" stopColor="#000" />
          <stop offset="0.75" stopColor="#fff" />
        </radialGradient>
        <mask id="fl-mascara">
          <rect width={W} height={H} fill="url(#fl-desvanecer)" />
        </mask>
      </defs>
      <g mask="url(#fl-mascara)">
        {lotes.map((l) => (
          <g key={l.id} className="fl-lote" style={{ '--demora': `${l.demora}s` }}>
            <rect x={l.x} y={l.y} width={l.w} height={l.h} rx="18" />
            {l.sensor && (
              <circle
                className="fl-sensor"
                cx={l.x + l.w / 2}
                cy={l.y + l.h / 2}
                r="5"
                style={{ '--titila': `${(l.id % 5) * 0.7}s` }}
              />
            )}
          </g>
        ))}
      </g>
    </svg>
  )
}
