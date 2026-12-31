import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import RobotEstatico from './RobotEstatico.jsx'
import './AgrobotRobot.css'

const Robot3D = lazy(() => import('./Robot3D.jsx'))

const ESTADOS = {
  reposo: 'Listo para tus preguntas',
  escuchando: 'Escuchando',
  pensando: 'Revisando tus datos',
  hablando: 'Respondiendo',
  datos: 'Mostrando la humedad',
  alerta: 'Animal fuera de la cerca',
  explicando: 'Explicando paso a paso',
  contento: 'Buena campaña',
  // Modo Cargar
  atento: 'Listo para anotar',
  transcribiendo: 'Transcribiendo el audio',
  entendiendo: 'Entendiendo lo que dijiste',
  anotando: 'Armando la carga',
  preguntando: 'Le falta un dato',
  esperando: 'Esperando que confirmes',
  guardado: 'Carga guardada',
  descartado: 'No guardó nada',
}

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

// Si el 3D falla por cualquier motivo, queda la imagen fija.
class SinRomper extends Component {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  render() {
    return this.state.error ? this.props.respaldo : this.props.children
  }
}

export default function AgrobotRobot({ modo, reducido, saludar = 0, cargar = false, hoja = 'vacia' }) {
  const caja = useRef(null)
  const [cerca, setCerca] = useState(false) // se monta recién cuando la sección se acerca
  const [visible, setVisible] = useState(false)
  const [saludo, setSaludo] = useState(0)
  const [webgl, setWebgl] = useState(hayWebGL)
  const [paginaVisible, setPaginaVisible] = useState(() => !import.meta.env.SSR && !document.hidden)
  const [conMouse] = useState(() => !import.meta.env.SSR && window.matchMedia('(pointer: fine)').matches)
  const saludoHecho = useRef(false)
  const usarRespaldo = useCallback(() => setWebgl(false), [])

  // Quien lo usa puede pedirle un saludo cambiando el número de `saludar`
  useEffect(() => {
    if (saludar > 0) setSaludo((n) => n + 1)
  }, [saludar])

  useEffect(() => {
    const el = caja.current
    let saludoPendiente
    const lejos = new IntersectionObserver(([e]) => e.isIntersecting && setCerca(true), { rootMargin: '600px 0px' })
    const enPantalla = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting)
        if (e.isIntersecting && !saludoHecho.current) {
          saludoHecho.current = true
          saludoPendiente = setTimeout(() => setSaludo((n) => n + 1), 400)
        }
      },
      { threshold: 0.3 },
    )
    lejos.observe(el)
    enPantalla.observe(el)
    const alCambiarVisibilidad = () => setPaginaVisible(!document.hidden)
    document.addEventListener('visibilitychange', alCambiarVisibilidad)
    return () => {
      clearTimeout(saludoPendiente)
      lejos.disconnect()
      enPantalla.disconnect()
      document.removeEventListener('visibilitychange', alCambiarVisibilidad)
    }
  }, [])

  return (
    <div className="robot" ref={caja}>
      <button
        type="button"
        className="robot-escena"
        onClick={() => setSaludo((n) => n + 1)}
        aria-label="Agrobot. Tocalo para que te salude"
      >
        {cerca && webgl ? (
          <SinRomper respaldo={<RobotEstatico />}>
            <Suspense fallback={<RobotEstatico />}>
              <Robot3D modo={modo} activo={visible && paginaVisible} reducido={reducido} saludo={saludo} seguirMouse={conMouse && visible && paginaVisible} onFallo={usarRespaldo} cargar={cargar} hoja={hoja} />
            </Suspense>
          </SinRomper>
        ) : (
          <RobotEstatico />
        )}
      </button>
      <p className={`robot-estado robot-estado-${modo}`} aria-hidden="true">
        {ESTADOS[modo] ?? ESTADOS.reposo}
      </p>
    </div>
  )
}
