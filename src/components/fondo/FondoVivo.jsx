import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion.js'
import urlCurvas from './curvas.svg'
import './FondoVivo.css'

// Fondo de toda la página: degradados navy sobrios que cambian de tono según la
// sección, y una textura muy suave de curvas de nivel que se corre apenas al bajar.
// Solo se anima opacidad y transform; con movimiento reducido queda fijo por sección.

// Orden de los tonos (cada uno es una capa en FondoVivo.css)
const TONOS = ['inicio', 'agrobot', 'mapa', 'equipos', 'contacto']
// Tono de cada sección. Las secciones claras no se ven, pero ayudan a que el cambio sea gradual.
const TONO = { inicio: 0, agrobot: 1, 'como-funciona': 1.5, campos: 2, dispositivos: 3, gestion: 3.4, preguntas: 3.7, contacto: 4 }
const DERIVA = 120 // px que se corre la textura en toda la página

export default function FondoVivo() {
  const reducido = useReducedMotion()
  const capas = useRef([])
  const textura = useRef(null)

  useEffect(() => {
    let secciones = []
    let rid = 0

    const medir = () => {
      secciones = Object.keys(TONO)
        .map((id) => {
          const el = document.getElementById(id)
          if (!el) return null
          const r = el.getBoundingClientRect()
          const top = r.top + window.scrollY
          return { top, bottom: top + r.height, centro: top + r.height / 2, t: TONO[id] }
        })
        .filter(Boolean)
        .sort((a, b) => a.top - b.top)
    }

    const pintar = () => {
      rid = 0
      if (!secciones.length) return
      const vh = window.innerHeight
      const y = window.scrollY
      const medio = y + vh / 2
      let f
      if (medio <= secciones[0].centro) f = secciones[0].t
      else if (medio >= secciones.at(-1).centro) f = secciones.at(-1).t
      else if (reducido) f = (secciones.find((s) => medio >= s.top && medio < s.bottom) ?? secciones[0]).t
      else {
        const i = secciones.findIndex((s) => s.centro > medio)
        const a = secciones[i - 1], b = secciones[i]
        f = a.t + (b.t - a.t) * ((medio - a.centro) / (b.centro - a.centro))
      }
      // Cada capa tapa a las de abajo: la actual entera y la siguiente fundiéndose encima
      const k = Math.min(TONOS.length - 1, Math.floor(f))
      const frac = reducido ? 0 : f - k
      capas.current.forEach((c, i) => {
        if (!c) return
        const o = i <= k ? 1 : i === k + 1 ? frac : 0
        c.style.opacity = o.toFixed(3)
        c.style.visibility = i < k || o === 0 ? 'hidden' : 'visible'
      })
      if (textura.current) {
        const total = Math.max(1, document.documentElement.scrollHeight - vh)
        // La intro tiene su propia grilla de lotes: las curvas aparecen al salir de ella
        textura.current.style.opacity = Math.max(0, Math.min(1, (y - vh * 0.3) / (vh * 0.5))).toFixed(3)
        textura.current.style.transform = reducido ? 'none' : `translate3d(0, ${(-(y / total) * DERIVA).toFixed(1)}px, 0)`
      }
    }

    const pedir = () => {
      if (!rid) rid = requestAnimationFrame(pintar)
    }
    const remedir = () => {
      medir()
      pedir()
    }
    medir()
    pintar()
    window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', remedir)
    const ro = new ResizeObserver(remedir)
    ro.observe(document.body)
    return () => {
      cancelAnimationFrame(rid)
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', remedir)
      ro.disconnect()
    }
  }, [reducido])

  return (
    <div className="fondo-vivo" aria-hidden="true">
      {TONOS.map((t, i) => (
        <div key={t} className={`fondo-tono tono-${t}`} ref={(n) => (capas.current[i] = n)} />
      ))}
      <div className="fondo-textura" ref={textura} style={import.meta.env.SSR ? undefined : { backgroundImage: `url(${urlCurvas})` }} />
    </div>
  )
}
