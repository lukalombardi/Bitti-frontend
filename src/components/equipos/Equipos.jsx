import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { EQUIPOS } from '../../data/equipos.js'
import { useReducedMotion } from '../../hooks/useReducedMotion.js'
import EscenaEquipo from './EscenaEquipo.jsx'
import AnimEquipo from './AnimEquipo.jsx'
import './Equipos.css'

const SALIDA = 320 // ms que tardan las otras cartas en irse

function Cifras({ cifras }) {
  return (
    <span className="eq-cifras">
      {cifras.map((c) => (
        <span key={c.t}>
          <strong>{c.n}</strong> {c.t}
        </span>
      ))}
    </span>
  )
}

export default function Equipos() {
  const reducido = useReducedMotion()
  const [abierto, setAbierto] = useState(null) // id del equipo abierto
  const [saliendo, setSaliendo] = useState(null) // id elegido mientras las otras se van
  const [volviendo, setVolviendo] = useState(false)
  const lista = useRef(null)
  const panel = useRef(null)
  const titulo = useRef(null)
  const cartas = useRef({})
  const origen = useRef({}) // dónde estaba cada carta, para expandir desde ahí y volver

  // El recorte que deja ver solo el lugar de la carta dentro del panel
  function recorte(id) {
    const o = origen.current[id]
    if (!o || !panel.current) return null
    const p = panel.current.getBoundingClientRect()
    return `inset(${o.top}px ${Math.max(0, p.width - o.left - o.w)}px ${Math.max(0, p.height - o.top - o.h)}px ${o.left}px round 22px)`
  }
  const pestanas = useRef({})
  const volverA = useRef(null)

  useEffect(() => {
    if (abierto || !volverA.current) return
    const carta = cartas.current[volverA.current]
    carta?.focus({ preventScroll: true })
    carta?.scrollIntoView({ block: 'nearest', behavior: reducido ? 'auto' : 'smooth' })
    volverA.current = null
  }, [abierto, reducido])

  function abrir(id) {
    if (saliendo || abierto) return
    const base = lista.current?.getBoundingClientRect()
    const rects = {}
    for (const d of EQUIPOS) {
      const r = cartas.current[d.id]?.getBoundingClientRect()
      if (r && base) rects[d.id] = { top: r.top - base.top, left: r.left - base.left, w: r.width, h: r.height }
    }
    origen.current = rects
    if (reducido) {
      setAbierto(id)
      return
    }
    setSaliendo(id)
    setTimeout(() => {
      setSaliendo(null)
      setAbierto(id)
    }, SALIDA)
  }

  function cerrar() {
    const id = abierto
    if (!id) return
    const terminar = () => {
      setAbierto(null)
      setVolviendo(!reducido)
      volverA.current = id
      setTimeout(() => setVolviendo(false), 500)
    }
    const hasta = recorte(id)
    if (reducido || !hasta) return terminar()
    const anim = panel.current.animate(
      [{ clipPath: 'inset(0 0 0 0 round 22px)', opacity: 1 }, { clipPath: hasta, opacity: 0.4 }],
      { duration: 300, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
    )
    anim.onfinish = terminar
  }

  function cambiar(id) {
    if (id === abierto) return
    setAbierto(id)
  }

  // Al abrir: la carta se expande en su lugar, desde su propio tamaño
  useLayoutEffect(() => {
    if (!abierto || !panel.current) return
    const desde = recorte(abierto)
    if (!reducido && desde) {
      panel.current.animate([{ clipPath: desde }, { clipPath: 'inset(0 0 0 0 round 22px)' }], { duration: 440, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' })
    }
    titulo.current?.focus({ preventScroll: true })
    // Las cajas de abajo abren el panel más arriba: lo traemos a la vista
    if (panel.current.getBoundingClientRect().top < 0) {
      panel.current.scrollIntoView({ block: 'start', behavior: reducido ? 'auto' : 'smooth' })
    }
    // solo cuando se abre, no al cambiar de pestaña
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto === null])

  useEffect(() => {
    if (!abierto) return
    const alTeclear = (e) => {
      if (e.key === 'Escape') cerrar()
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  })

  function teclaPestana(e, i) {
    const n = EQUIPOS.length
    let j = null
    if (e.key === 'ArrowRight') j = (i + 1) % n
    if (e.key === 'ArrowLeft') j = (i - 1 + n) % n
    if (j === null) return
    e.preventDefault()
    const id = EQUIPOS[j].id
    cambiar(id)
    pestanas.current[id]?.focus()
  }

  const equipo = EQUIPOS.find((x) => x.id === abierto)
  return (
    <section id="dispositivos" className="seccion equipos">
      <div className="contenedor">
        <div className="eq-cabecera">
          <h2 className="titulo">Cuatro equipos para mirar el campo sin ir.</h2>
          <p className="bajada">
            Los estamos desarrollando: lo que ves son modelos 3D. Buscamos productores que quieran sumarse a las primeras pruebas en su campo.
          </p>
        </div>

        <div className="eq-zona" ref={lista}>
          {!equipo ? (
            <ul className={`eq-cartas${volviendo ? ' volviendo' : ''}`}>
              {EQUIPOS.map((d, i) => {
                let clase = ''
                if (saliendo) clase = d.id === saliendo ? ' elegida' : i % 2 ? ' se-va der' : ' se-va izq'
                return (
                  <li key={d.id} className={`eq-carta eq-${d.id}${clase}`} style={{ '--i': i }}>
                    <button type="button" ref={(n) => (cartas.current[d.id] = n)} onClick={() => abrir(d.id)} aria-label={`${d.nombre}: ver cómo funciona`}>
                      <EscenaEquipo id={d.id} alt={d.escena} reducido={reducido} />
                      <span className="eq-texto">
                        <span className="eq-para">{d.para}</span>
                        <span className="eq-nombre">{d.nombre}</span>
                        <span className="eq-resumen">{d.resumen}</span>
                        <Cifras cifras={d.cifras} />
                        <span className="eq-ver">Ver cómo funciona</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="eq-panel" ref={panel}>
              <div className="eq-barra">
                <div className="eq-pestanas" role="tablist" aria-label="Equipos">
                  {EQUIPOS.map((d, i) => (
                    <button
                      key={d.id}
                      type="button"
                      role="tab"
                      id={`pestana-${d.id}`}
                      ref={(n) => (pestanas.current[d.id] = n)}
                      aria-selected={d.id === abierto}
                      aria-controls="panel-equipo"
                      tabIndex={d.id === abierto ? 0 : -1}
                      onClick={() => cambiar(d.id)}
                      onKeyDown={(e) => teclaPestana(e, i)}
                    >
                      {d.nombre}
                    </button>
                  ))}
                </div>
                <button type="button" className="eq-cerrar" onClick={cerrar} aria-label="Cerrar y volver a los cuatro equipos" title="Volver a los cuatro equipos (Esc)">
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              <div className="eq-cuerpo" id="panel-equipo" role="tabpanel" aria-labelledby={`pestana-${abierto}`} key={abierto}>
                <AnimEquipo equipo={equipo} reducido={reducido} />
                <div className="eq-info">
                  <p className="eq-para">{equipo.para}</p>
                  <h3 ref={titulo} tabIndex={-1}>
                    {equipo.nombre}
                  </h3>
                  <p className="eq-resumen">{equipo.resumen}</p>
                  <Cifras cifras={equipo.cifras} />
                </div>
                <div className="eq-ficha">
                  <dl className="eq-datos">
                    {equipo.datos.map((x) => (
                      <div key={x.k}>
                        <dt>{x.k}</dt>
                        <dd>{x.v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="eq-cierre">
                    <p className="eq-nota">Equipo en desarrollo. Los números son de diseño y de pruebas en computadora: los vamos a validar en el campo.</p>
                    <a href="#contacto" className="boton">
                      Quiero probarlo en mi campo
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
