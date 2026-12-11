import { useEffect, useRef } from 'react'

// Geometría del logo en una grilla de 600 × 600 (medida sobre Logo.jpg).
// Se dibujan siempre 3 piezas: abajo-derecha, arriba-derecha y la barra izquierda.
const R = 42
const LIMA = '#8ACC2C'
const LIMA_CLARA = '#CCF46D'
const VERDE = '#2F9E6B'

// [x, y, ancho, alto, color] por pieza y por estado
const ESTADOS = {
  cuadrado: {
    rb: [0, 0, 600, 600, LIMA],
    rt: [0, 0, 600, 600, LIMA],
    l: [0, 0, 600, 600, LIMA],
  },
  dos: {
    rb: [222, 300, 378, 300, LIMA],
    rt: [222, 0, 378, 600, LIMA],
    l: [0, 0, 186, 600, LIMA],
  },
  logo: {
    rb: [222, 318, 378, 282, VERDE],
    rt: [222, 0, 378, 281, LIMA_CLARA],
    l: [0, 0, 186, 600, LIMA],
  },
}

const PIEZAS = ['rb', 'rt', 'l']

const hexARgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mezclar = (a, b, t) => {
  const [ra, ga, ba] = hexARgb(a)
  const [rb, gb, bb] = hexARgb(b)
  return `rgb(${Math.round(ra + (rb - ra) * t)}, ${Math.round(ga + (gb - ga) * t)}, ${Math.round(ba + (bb - ba) * t)})`
}

// Rebote leve: se pasa un poco y vuelve.
const rebote = (t) => {
  const c1 = 1.2
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

/**
 * El isotipo de BITTI. Con `animar` arma la secuencia:
 * cuadrado sólido → 2 rectángulos → 1 rectángulo y 2 cuadrados (el logo).
 */
export default function LogoMark({ animar = false, onArmado, className = '', titulo }) {
  const refs = { rb: useRef(null), rt: useRef(null), l: useRef(null) }
  const svgRef = useRef(null)

  useEffect(() => {
    const pintar = (de, a, t, tColor = t) => {
      for (const p of PIEZAS) {
        const el = refs[p].current
        if (!el) continue
        const [x0, y0, w0, h0, c0] = ESTADOS[de][p]
        const [x1, y1, w1, h1, c1] = ESTADOS[a][p]
        el.setAttribute('x', x0 + (x1 - x0) * t)
        el.setAttribute('y', y0 + (y1 - y0) * t)
        el.setAttribute('width', Math.max(0, w0 + (w1 - w0) * t))
        el.setAttribute('height', Math.max(0, h0 + (h1 - h0) * t))
        el.setAttribute('fill', mezclar(c0, c1, Math.min(1, Math.max(0, tColor))))
      }
    }

    if (!animar) {
      pintar('logo', 'logo', 1)
      return
    }

    pintar('cuadrado', 'cuadrado', 1)
    let frame
    let cancelado = false
    const inicio = performance.now()
    // Línea de tiempo (ms): entra el cuadrado, se parte en 2, el derecho se parte en 2 y toma color.
    const PASOS = [
      { de: 'cuadrado', a: 'dos', desde: 520, dura: 520 },
      { de: 'dos', a: 'logo', desde: 1140, dura: 560 },
    ]
    const FIN = 1700

    const tick = (ahora) => {
      if (cancelado) return
      const t = ahora - inicio
      const svg = svgRef.current
      if (svg) {
        const e = Math.min(1, t / 380)
        const s = 0.6 + 0.4 * rebote(e)
        svg.style.transform = `scale(${s})`
        svg.style.opacity = Math.min(1, t / 200)
      }
      for (const paso of PASOS) {
        const local = (t - paso.desde) / paso.dura
        if (local >= 0 && local <= 1.2) {
          const k = Math.min(1, local)
          pintar(paso.de, paso.a, rebote(k), k)
        }
      }
      if (t < FIN) {
        frame = requestAnimationFrame(tick)
      } else {
        pintar('logo', 'logo', 1)
        if (svg) svg.style.transform = ''
        onArmado?.()
      }
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelado = true
      cancelAnimationFrame(frame)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animar])

  return (
    <svg
      ref={svgRef}
      className={`logo-mark ${className}`}
      viewBox="-6 -6 612 612"
      role={titulo ? 'img' : undefined}
      aria-hidden={titulo ? undefined : true}
      aria-label={titulo}
      style={animar ? { opacity: 0 } : undefined}
    >
      {PIEZAS.map((p) => {
        const [x, y, w, h, c] = ESTADOS.logo[p]
        return <rect key={p} ref={refs[p]} x={x} y={y} width={w} height={h} rx={R} fill={c} />
      })}
    </svg>
  )
}
