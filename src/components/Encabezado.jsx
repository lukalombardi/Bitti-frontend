import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import LogoBitti from './LogoBitti.jsx'
import LogoMark from './LogoMark.jsx'
import { ICONO, VB, acotar, pintarLogo, rebote, suave } from './logoBitti.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import './Encabezado.css'

const ALTO_HEADER = 68
const ALTO_LOGO_HEADER = 30
const CENTRO_PALABRA = { x: 960, y: 451 }
const ANCHO_PALABRA = 580

// Línea de tiempo de la intro (ms)
const T = {
  pop: 380, // entra el cuadrado
  dos: [520, 520], // se parte en 2 rectángulos [inicio, duración]
  logo: [1140, 560], // el derecho se parte en 2 cuadrados y toman color
  palabra: [1950, 1100], // el rectángulo va a la b y los cuadrados a los puntos de las i
  letras: [2400, 1000], // aparece el resto de las letras
}
const FIN_INTRO = T.letras[0] + T.letras[1]

const LINKS = [
  { href: '#agrobot', texto: 'Agrobot' },
  { href: '#como-funciona', texto: 'Cómo funciona' },
  { href: '#campos', texto: 'Tus campos' },
  { href: '#dispositivos', texto: 'Dispositivos' },
  { href: '#preguntas', texto: 'Preguntas' },
]

function NombreChico() {
  return (
    <span className="header-nombre" aria-hidden="true">
      b<span className="i">ı</span>tt<span className="i">ı</span>
    </span>
  )
}

export default function Encabezado() {
  const reducido = useReducedMotion()
  const [armado, setArmado] = useState(reducido)
  const [progreso, setProgreso] = useState(0)
  const viajeroRef = useRef(null)
  const svgRef = useRef(null)
  const inicio = useRef(null)
  const scroll = useRef(0)

  // Calcula todo el cuadro a partir del tiempo de la intro y del scroll.
  const dibujar = useRef(() => {})
  dibujar.current = () => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const p = scroll.current
    const xFin = vw < 640 ? 20 : Math.max(24, (vw - 1200) / 2 + 40)
    const yFin = (ALTO_HEADER - ALTO_LOGO_HEADER) / 2

    if (reducido) {
      // Sin animación: la palabra ya armada en el centro y el ícono fijo en el encabezado.
      const s0 = Math.min((vw * 0.8) / ANCHO_PALABRA, (vh * 0.3) / ICONO.lado, 1.3)
      const svg = viajeroRef.current
      svg.style.transform = `translate(${vw / 2 - s0 * (CENTRO_PALABRA.x - VB.x)}px, ${vh * 0.43 - s0 * (CENTRO_PALABRA.y - VB.y)}px) scale(${s0})`
      svg.style.opacity = 1 - acotar(p / 0.5)
      pintarLogo(svgRef.current, { de: 'palabra', a: 'palabra', t: 1, letras: 1 })
      return
    }

    const t = inicio.current == null ? 0 : performance.now() - inicio.current
    let estado
    if (t < T.logo[0] + T.logo[1]) {
      const [d0, dd] = T.dos
      const [l0, ld] = T.logo
      if (t < l0) {
        const k = acotar((t - d0) / dd)
        estado = { de: 'cuadrado', a: 'dos', t: rebote(k), tColor: k }
      } else {
        const k = acotar((t - l0) / ld)
        estado = { de: 'dos', a: 'logo', t: rebote(k), tColor: k }
      }
    } else {
      // De ícono a palabra; al hacer scroll vuelve a ícono
      const mIntro = suave(acotar((t - T.palabra[0]) / T.palabra[1]))
      const m = Math.min(mIntro, 1 - acotar(p / 0.4))
      estado = { de: 'logo', a: 'palabra', t: suave(m), tColor: m }
    }
    const letras = Math.min(acotar((t - T.letras[0]) / T.letras[1]), 1 - acotar(p / 0.22))
    const pop = 0.6 + 0.4 * rebote(acotar(t / T.pop))
    pintarLogo(svgRef.current, { ...estado, letras, pop, opacidad: acotar(t / 200) })

    // Viaje: centrado en el hero → ícono arriba a la izquierda
    const s0 = Math.min((vw * 0.8) / ANCHO_PALABRA, (vh * 0.3) / ICONO.lado, 1.3)
    const tx0 = vw / 2 - s0 * (CENTRO_PALABRA.x - VB.x)
    const ty0 = vh * 0.43 - s0 * (CENTRO_PALABRA.y - VB.y)
    const s1 = ALTO_LOGO_HEADER / ICONO.lado
    const tx1 = xFin - s1 * (ICONO.x - VB.x)
    const ty1 = yFin - s1 * (ICONO.y - VB.y)
    const q = suave(acotar((p - 0.12) / 0.88))
    const s = s0 + (s1 - s0) * q
    viajeroRef.current.style.transform = `translate(${tx0 + (tx1 - tx0) * q}px, ${ty0 + (ty1 - ty0) * q}px) scale(${s})`
  }

  useEffect(() => {
    if (reducido) {
      setArmado(true)
      dibujar.current()
      return
    }
    inicio.current = performance.now()
    let frame
    const tick = () => {
      dibujar.current()
      if (performance.now() - inicio.current < FIN_INTRO + 50) frame = requestAnimationFrame(tick)
      else setArmado(true)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reducido])

  useLayoutEffect(() => {
    let frame
    const alScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        scroll.current = acotar(window.scrollY / (window.innerHeight * 0.6))
        setProgreso(scroll.current)
        dibujar.current()
      })
    }
    alScroll()
    window.addEventListener('scroll', alScroll, { passive: true })
    window.addEventListener('resize', alScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', alScroll)
      window.removeEventListener('resize', alScroll)
    }
  }, [])

  const enHeader = progreso > 0.85
  const irAlInicio = (e) => {
    e.preventDefault()
    window.scrollTo({ top: 0, behavior: reducido ? 'auto' : 'smooth' })
  }

  return (
    <>
      <header className={`encabezado ${enHeader ? 'fijo' : ''}`}>
        <div className="encabezado-fondo" style={{ opacity: acotar((progreso - 0.6) / 0.4) }} />
        <a
          href="#inicio"
          className="encabezado-home"
          onClick={irAlInicio}
          aria-label="BITTI, volver al inicio"
          tabIndex={enHeader ? 0 : -1}
        >
          {reducido && <LogoMark className="icono-fijo" />}
          <NombreChico />
        </a>
        <nav className="encabezado-nav" aria-label="Secciones">
          <ul>
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} tabIndex={enHeader ? 0 : -1}>
                  {l.texto}
                </a>
              </li>
            ))}
          </ul>
          <a className="boton encabezado-cta" href="#contacto" tabIndex={enHeader ? 0 : -1}>
            Sumate a las pruebas
          </a>
        </nav>
      </header>

      <div ref={viajeroRef} className="viajero" aria-hidden="true">
        <LogoBitti ref={svgRef} estado={reducido ? 'palabra' : 'cuadrado'} />
      </div>

      <div
        className={`intro-capa ${armado ? 'visible' : ''}`}
        style={{ opacity: armado ? 1 - acotar(progreso / 0.35) : 0 }}
        aria-hidden="true"
      >
        <p className="intro-lema">Tu campo, desde donde estés.</p>
        <span className="intro-desplazate">
          Desplazate
          <svg viewBox="0 0 16 24" width="14" height="22">
            <rect x="1" y="1" width="14" height="22" rx="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <rect className="rueda" x="6.5" y="5" width="3" height="5" rx="1.5" fill="currentColor" />
          </svg>
        </span>
      </div>
    </>
  )
}
