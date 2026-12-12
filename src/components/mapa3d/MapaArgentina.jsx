import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { CAMPOS } from '../../data/campos.js'
import { useReducedMotion } from '../../hooks/useReducedMotion.js'
import MapaCampos from '../MapaCampos.jsx'
import './MapaArgentina.css'

const Escena = lazy(() => import('./Escena.jsx'))

function hayWebGL() {
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2')
    const disponible = Boolean(gl)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return disponible
  } catch {
    return false
  }
}

// Dónde va cada etiqueta respecto de su marcador, para que no se pisen
const ANCLAS = { esperanza: 'abajo', rita: 'derecha' }

const humedadTexto = (h) => (h == null ? 'Potrero' : `${h} %`)

export default function MapaArgentina() {
  const [webgl, setWebgl] = useState(hayWebGL)
  if (!webgl) return <MapaCampos /> // sin WebGL queda el mapa plano
  return <MapaSeguro><Mapa3D onFallo={() => setWebgl(false)} /></MapaSeguro>
}

class MapaSeguro extends Component {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  render() {
    return this.state.error ? <MapaCampos /> : this.props.children
  }
}

function Mapa3D({ onFallo }) {
  const reducido = useReducedMotion()
  const [movil] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const [elegido, setElegido] = useState(null)
  const [cerca, setCerca] = useState(false)
  const [visible, setVisible] = useState(false)
  const [paginaVisible, setPaginaVisible] = useState(() => !document.hidden)
  const seccion = useRef(null)
  const tooltip = useRef(null)
  const etiquetas = useRef({})
  const panelRef = useRef(null)
  const botonesCampo = useRef({})
  const ultimoCampo = useRef(null)
  const campo = CAMPOS.find((c) => c.id === elegido) ?? null

  useEffect(() => {
    const el = seccion.current
    const lejos = new IntersectionObserver(([e]) => e.isIntersecting && setCerca(true), { rootMargin: '800px 0px' })
    const enPantalla = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 })
    lejos.observe(el)
    enPantalla.observe(el)
    const alCambiarVisibilidad = () => setPaginaVisible(!document.hidden)
    document.addEventListener('visibilitychange', alCambiarVisibilidad)
    return () => {
      lejos.disconnect()
      enPantalla.disconnect()
      document.removeEventListener('visibilitychange', alCambiarVisibilidad)
      document.body.style.cursor = ''
    }
  }, [])

  // Escape vuelve al país
  useEffect(() => {
    if (!elegido) return
    const tecla = (e) => e.key === 'Escape' && setElegido(null)
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [elegido])

  useEffect(() => {
    if (elegido) {
      ultimoCampo.current = elegido
      panelRef.current?.focus({ preventScroll: true })
    } else if (ultimoCampo.current) {
      botonesCampo.current[ultimoCampo.current]?.focus({ preventScroll: true })
      ultimoCampo.current = null
    }
  }, [elegido])

  const alHover = useCallback((info) => {
    const el = tooltip.current
    if (!el) return
    if (!info) {
      el.style.opacity = 0
      return
    }
    const caja = seccion.current.getBoundingClientRect()
    const c = CAMPOS.find((x) => x.provincia === info.id)
    el.innerHTML = c
      ? `<strong>${info.nombre}</strong><span>${c.nombre}${c.alertas.length ? `, ${c.alertas.length} alerta` : ''}. Tocá para ver el campo.</span>`
      : `<strong>${info.nombre}</strong><span>Sin campos cargados</span>`
    el.style.opacity = 1
    el.style.transform = `translate(${info.x - caja.left + 16}px, ${info.y - caja.top + 16}px)`
  }, [])

  const elegir = useCallback((id) => {
    setElegido(id)
    if (tooltip.current) tooltip.current.style.opacity = 0
    document.body.style.cursor = ''
  }, [])

  return (
    <section id="campos" className={`mapa3d ${campo ? 'con-campo' : ''}`} ref={seccion}>
      <div className="mapa3d-lienzo">
        {cerca && (
          <Suspense fallback={<div className="mapa3d-cargando">Cargando el mapa…</div>}>
            <Escena
              elegido={elegido}
              onElegir={elegir}
              onHover={movil ? undefined : alHover}
              reducido={reducido}
              movil={movil}
              activo={visible && paginaVisible}
              onFallo={onFallo}
              etiquetas={etiquetas}
            />
          </Suspense>
        )}
      </div>

      <div className="mapa3d-etiquetas" aria-hidden="true">
        {CAMPOS.map((c) => (
          <span
            key={c.id}
            className={`mapa3d-etiqueta ${c.alertas.length ? 'con-alerta' : ''} ancla-${ANCLAS[c.id] ?? 'arriba'}`}
            ref={(el) => {
              etiquetas.current[c.id] = el
            }}
          >
            {c.nombre}
          </span>
        ))}
      </div>
      <div className="mapa3d-tooltip" ref={tooltip} aria-hidden="true" />

      <div className="contenedor mapa3d-ui">
        <div className="mapa3d-intro" hidden={Boolean(campo)}>
          <p className="mapa3d-eyebrow">Tu campo, en perspectiva</p>
          <h2 className="titulo">Todos tus campos, en un mapa.</h2>
          <p className="bajada">
            Mi campo abre con el país entero y tus establecimientos marcados. Elegí uno y entrás a ver qué pasa ahí, en
            vivo.
          </p>
          <ul className="mapa3d-lista">
            {CAMPOS.map((c) => (
              <li key={c.id}>
                <button type="button" ref={(el) => { botonesCampo.current[c.id] = el }} onClick={() => elegir(c.id)}>
                  <span>
                    <strong>{c.nombre}</strong>
                    <span className="mapa3d-lista-prov">{c.provinciaNombre}</span>
                  </span>
                  {c.alertas.length > 0 ? (
                    <span className="mapa3d-badge">{c.alertas.length} alerta</span>
                  ) : (
                    <span className="mapa3d-badge ok">En orden</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
          <p className="nota">{movil ? 'Tocá una provincia resaltada.' : 'Pasá el mouse por las provincias resaltadas y hacé clic.'} Datos de ejemplo.</p>
        </div>

        {campo && (
          <aside className="mapa3d-panel" ref={panelRef} tabIndex={-1} aria-labelledby="mapa3d-panel-titulo">
            <button type="button" className="mapa3d-volver" onClick={() => setElegido(null)}>
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Volver al mapa
            </button>
            <h3 id="mapa3d-panel-titulo">{campo.nombre}</h3>
            <p className="mapa3d-panel-zona">
              {campo.provinciaNombre}. {campo.zona}. {campo.hectareas} ha.
            </p>

            {campo.alertas.length > 0 ? (
              <ul className="mapa3d-alertas">
                {campo.alertas.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            ) : (
              <p className="mapa3d-ok">Todo en orden. Última lectura hace 4 minutos.</p>
            )}

            <h4>Lotes</h4>
            <ul className="mapa3d-lotes">
              {campo.lotes.map(([, , , , estado], i) => (
                <li key={i} className={estado === 'alerta' ? 'baja' : ''}>
                  <span>{estado === 'potrero' ? `Potrero ${i - 1}` : `Lote ${i + 1}`}</span>
                  <span>{estado === 'potrero' ? `${campo.ganado} animales` : `Humedad ${humedadTexto(campo.humedad[i])}`}</span>
                </li>
              ))}
            </ul>

            <h4>Cómo lo sabemos</h4>
            <ul className="mapa3d-como">
              <li>
                <span className="punto estaca" aria-hidden="true" />
                Cada estaca mide la humedad del suelo a 10, 30 y 60 cm.
              </li>
              {campo.ganado > 0 && (
                <li>
                  <span className="punto collar" aria-hidden="true" />
                  Cada collar manda dónde está el animal cada 5 minutos.
                </li>
              )}
              <li>
                <span className="punto estacion" aria-hidden="true" />
                Los datos viajan por radio a la estación, que los sube a internet.
              </li>
            </ul>
          </aside>
        )}
      </div>
    </section>
  )
}
