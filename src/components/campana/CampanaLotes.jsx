import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ESTADOS, LOTES, TAREAS, fechaCorta } from '../../data/campana.js'
import { useReducedMotion } from '../../hooks/useReducedMotion.js'
import { GRILLA } from './layout.js'
import './CampanaLotes.css'

const CampoLotes3D = lazy(() => import('./CampoLotes3D.jsx'))

function soportaWebGL() {
  try {
    const contexto = document.createElement('canvas').getContext('webgl2')
    if (!contexto) return false
    contexto.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

class LimiteEscena extends Component {
  state = { fallo: false }
  static getDerivedStateFromError() { return { fallo: true } }
  render() { return this.state.fallo ? this.props.respaldo : this.props.children }
}

/** Flat map used when there is no WebGL (and while the 3D model loads). */
function MapaPlano({ seleccionado, onSeleccionar }) {
  return (
    <div className="campana-plano" style={{ gridTemplateColumns: GRILLA.columnas.map((c) => `${c}fr`).join(' '), gridTemplateRows: GRILLA.filas.map((f) => `${f}fr`).join(' ') }}>
      {LOTES.map((lote) => (
        <button
          type="button" key={lote.id} tabIndex={-1} aria-hidden="true"
          className={`campana-plano-lote estado-${lote.estado}`} data-activo={seleccionado === lote.id}
          onClick={() => onSeleccionar(lote.id)}
        >L{lote.id}</button>
      ))}
    </div>
  )
}

export default function CampanaLotes() {
  const [seleccionado, setSeleccionado] = useState(1)
  const [hover, setHover] = useState(null)
  const [cerca, setCerca] = useState(false)
  const [webgl] = useState(soportaWebGL)
  const [fallo, setFallo] = useState(false)
  const reducido = useReducedMotion()
  const mapa = useRef(null)
  const lote = LOTES.find((l) => l.id === seleccionado)
  const estado = ESTADOS[lote.estado]

  useEffect(() => {
    const observador = new IntersectionObserver(([entrada]) => {
      if (entrada.isIntersecting) { setCerca(true); observador.disconnect() }
    }, { rootMargin: '300px' })
    observador.observe(mapa.current)
    return () => observador.disconnect()
  }, [])

  const plano = <MapaPlano seleccionado={seleccionado} onSeleccionar={setSeleccionado} />

  return (
    <div className="gestion-vista campana">
      <div className="gestion-vista-barra"><span className="gestion-vista-marca">bitti</span><span>Mi campaña · 2026</span><span className="gestion-vista-demo">Ejemplo</span></div>
      <div className="campana-cuerpo">
        <div className="campana-mapa" ref={mapa}>
          <div className="campana-escena" aria-hidden="true">
            {cerca && webgl && !fallo ? (
              <LimiteEscena respaldo={plano}>
                <Suspense fallback={plano}>
                  <CampoLotes3D
                    lotes={LOTES} seleccionado={seleccionado} onSeleccionar={setSeleccionado}
                    hover={hover} onHover={setHover} reducido={reducido} onContextLost={() => setFallo(true)}
                  />
                </Suspense>
              </LimiteEscena>
            ) : plano}
          </div>
          <ul className="campana-leyenda" aria-label="Referencias">
            {Object.entries(ESTADOS).map(([id, e]) => <li key={id}><i className={`estado-${id}`} />{e.nombre}</li>)}
          </ul>
        </div>

        <div className="campana-detalle" aria-live="polite" key={lote.id}>
          <div className="campana-detalle-cabecera">
            <p className="campana-detalle-lote">Lote {lote.id}</p>
            <span className={`campana-estado estado-${lote.estado}`}>{estado.nombre}</span>
          </div>
          <p className="campana-detalle-cultivo">{lote.cultivo} · {lote.hectareas} ha</p>
          <ol className="campana-registro">
            {lote.registro.map((r, i) => (
              <li key={i} style={{ '--tarea': TAREAS[r.tarea].color, '--i': i }}>
                <span className="campana-registro-tarea">{TAREAS[r.tarea].nombre}{r.detalle && <small>{r.detalle}</small>}</span>
                <time dateTime={r.fecha}>{fechaCorta(r.fecha)}</time>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="campana-selector" role="group" aria-label="Elegí un lote para ver su registro">
        {LOTES.map((l) => (
          <button
            type="button" key={l.id} aria-pressed={seleccionado === l.id}
            aria-label={`Lote ${l.id}, ${l.cultivo}, ${ESTADOS[l.estado].nombre}`}
            onClick={() => setSeleccionado(l.id)}
          ><i className={`estado-${l.estado}`} />L{l.id}</button>
        ))}
      </div>
      <div className="gestion-vista-pie"><span className="gestion-archivo-icono" aria-hidden="true">↗</span> Tocá un lote y mirá todo lo que se le hizo.</div>
    </div>
  )
}
