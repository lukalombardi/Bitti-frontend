import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { PREGUNTAS } from '../data/contenido.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import LandscapeFallback from './hero3d/LandscapeFallback.jsx'
import './Faq.css'

const CampoPreguntas = lazy(() => import('./faq3d/CampoPreguntas.jsx'))

// Un lugar del campo por pregunta, en el mismo orden que PREGUNTAS (y que LUGARES en CampoPreguntas.jsx).
const LUGARES = [
  { nombre: 'Estación', tema: 'CONEXIÓN', icono: 'red' },
  { nombre: 'Casa', tema: 'GESTIÓN', icono: 'casa' },
  { nombre: 'Estaca y collar', tema: 'DISPOSITIVOS', icono: 'estaca', nota: 'En desarrollo' },
  { nombre: 'Agrobot', tema: 'ASISTENTE', icono: 'chat' },
  { nombre: 'Tus campos', tema: 'VARIOS CAMPOS', icono: 'mapa', lejos: true },
  { nombre: 'Tranquera', tema: 'PLANES', icono: 'brote' },
]

const CAMINOS = {
  red: 'M3 8a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 4a4 4 0 0 1 6 0m-3 4h.01',
  casa: 'M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5h4v5',
  estaca: 'M9 3h6v8H9zM12 11v10M7 21h10',
  chat: 'M5 5h14v10H9l-4 4zM9 9h6M9 12h4',
  mapa: 'm3 7 6-3 6 3 6-3v13l-6 3-6-3-6 3zM9 4v13m6-10v13',
  brote: 'M12 21v-9m0 0c0-4-3-6-7-6 0 4 3 6 7 6Zm0 0c0-3 2-5 6-5 0 3-2 5-6 5Z',
  flecha: 'M5 12h14m-6-6 6 6-6 6',
}

function Icono({ nombre, tam = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={tam} height={tam} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={CAMINOS[nombre]} />
    </svg>
  )
}

function soportaWebGL() {
  try {
    const canvas = document.createElement('canvas')
    const contexto = canvas.getContext('webgl2')
    if (!contexto) return false
    contexto.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

class LimiteEscena extends Component {
  state = { fallo: false }
  static getDerivedStateFromError() {
    return { fallo: true }
  }
  componentDidCatch() {
    this.props.onFallo?.()
  }
  render() {
    return this.state.fallo ? <LandscapeFallback /> : this.props.children
  }
}

const dosDigitos = (n) => String(n).padStart(2, '0')

export default function Faq() {
  const [activa, setActiva] = useState(0)
  const [pausado, setPausado] = useState(false)
  const reducido = useReducedMotion()
  const [webgl] = useState(soportaWebGL)
  const [fallo, setFallo] = useState(false)
  const [cerca, setCerca] = useState(false)
  const [visible, setVisible] = useState(false)
  const [primerPlano, setPrimerPlano] = useState(() => !import.meta.env.SSR && !document.hidden)
  const escena = useRef(null)
  const marcadores = useRef([])
  const total = PREGUNTAS.length
  const pregunta = PREGUNTAS[activa]
  const lugar = LUGARES[activa]
  const con3d = cerca && webgl && !fallo

  useEffect(() => {
    const nodo = escena.current
    const precarga = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setCerca(true)
        precarga.disconnect()
      }
    }, { rootMargin: '300px' })
    const observador = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    const alCambiar = () => setPrimerPlano(!document.hidden)
    precarga.observe(nodo)
    observador.observe(nodo)
    document.addEventListener('visibilitychange', alCambiar)
    return () => {
      precarga.disconnect()
      observador.disconnect()
      document.removeEventListener('visibilitychange', alCambiar)
    }
  }, [])

  const alFallar = useCallback(() => setFallo(true), [])
  const mover = (paso) => setActiva((i) => (i + paso + total) % total)

  return (
    <section id="preguntas" className="seccion claro faq" aria-labelledby="faq-titulo">
      <div className="contenedor faq-grilla">
        <div className="faq-texto">
          <p className="faq-indice">PREGUNTAS FRECUENTES</p>
          <h2 id="faq-titulo" className="titulo">Preguntale<br />al campo.</h2>
          <p className="faq-bajada">Cada duda vive en un lugar del campo. Tocá un punto o elegí una pregunta.</p>
          <ol className="faq-lista">
            {PREGUNTAS.map((q, i) => (
              <li key={q.p}>
                {import.meta.env.SSR ? (
                  <details>
                    <summary className="faq-opcion-texto">{q.p}</summary>
                    <p>{q.r}</p>
                  </details>
                ) : (
                  <button type="button" className="faq-opcion" aria-pressed={activa === i} aria-controls="faq-respuesta" onClick={() => setActiva(i)}>
                    <span className="faq-opcion-num">{dosDigitos(i + 1)}</span>
                    <span className="faq-opcion-texto">{q.p}</span>
                    <span className="faq-opcion-icono"><Icono nombre={LUGARES[i].icono} tam={16} /></span>
                  </button>
                )}
              </li>
            ))}
          </ol>
          <p className="faq-otra">¿Tenés otra duda? <a href="#contacto">Escribinos <span aria-hidden="true">↗</span></a></p>
        </div>

        <div className="faq-panel">
          <div className="faq-panel-cabecera">
            <span>UN CAMPO CON RESPUESTAS</span>
            {!reducido && con3d && (
              <button type="button" className="faq-pausa" aria-label={pausado ? 'Reanudar animación del campo' : 'Pausar animación del campo'} aria-pressed={pausado} onClick={() => setPausado(!pausado)}>
                <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">{pausado ? <path d="m5 3 8 5-8 5Z" /> : <path d="M4 3h3v10H4zm5 0h3v10H9z" />}</svg>
              </button>
            )}
          </div>

          <div className="faq-escena" ref={escena} role="img" aria-label={`Maqueta ilustrativa del campo, enfocada en: ${lugar.nombre}`}>
            <div className="faq-escena-brillo" aria-hidden="true" />
            <div className="faq-lienzo" aria-hidden="true">
              {con3d ? (
                <LimiteEscena onFallo={alFallar}>
                  <Suspense fallback={<LandscapeFallback />}>
                    <CampoPreguntas activa={activa} animar={visible && primerPlano && !pausado && !reducido} marcadores={marcadores} onContextLost={alFallar} />
                  </Suspense>
                </LimiteEscena>
              ) : <LandscapeFallback />}
            </div>
            {con3d && (
              // Los mismos puntos que la lista: quedan fuera del orden de tabulación para no repetirla.
              <div className={`faq-marcadores${LUGARES[activa].lejos ? " solo-activo" : ""}`} aria-hidden="true">
                {LUGARES.map((l, i) => (
                  <div key={l.nombre} className="faq-marcador" data-fuera="true" ref={(n) => { marcadores.current[i] = n }}>
                    <button type="button" tabIndex={-1} className={activa === i ? 'activo' : undefined} onClick={() => setActiva(i)}>
                      <span className="faq-marcador-punto">{i + 1}</span>
                      <span className="faq-marcador-nombre">{l.nombre}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {!import.meta.env.SSR && <div id="faq-respuesta" className="faq-tarjeta" key={activa} aria-live="polite" aria-atomic="true">
            <div className="faq-tarjeta-icono"><Icono nombre={lugar.icono} /></div>
            <div className="faq-tarjeta-cuerpo">
              <p className="faq-tarjeta-etiqueta">
                {dosDigitos(activa + 1)} / {dosDigitos(total)} · {lugar.tema}
                {lugar.nota && <span className="faq-tarjeta-nota">{lugar.nota}</span>}
              </p>
              <h3>{pregunta.p}</h3>
              <p>{pregunta.r}</p>
            </div>
            <div className="faq-tarjeta-nav">
              <button type="button" aria-label="Pregunta anterior" onClick={() => mover(-1)}><Icono nombre="flecha" tam={16} /></button>
              <button type="button" aria-label="Pregunta siguiente" onClick={() => mover(1)}><Icono nombre="flecha" tam={16} /></button>
            </div>
          </div>}
          <p className="faq-escena-nota">Vista ilustrativa · los dispositivos están en desarrollo</p>
        </div>
      </div>
    </section>
  )
}
