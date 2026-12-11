import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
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
}

function hayWebGL() {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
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

export default function AgrobotRobot({ modo, reducido }) {
  const caja = useRef(null)
  const [cerca, setCerca] = useState(false) // se monta recién cuando la sección se acerca
  const [visible, setVisible] = useState(false)
  const [saludo, setSaludo] = useState(0)
  const [webgl] = useState(hayWebGL)
  const [conMouse] = useState(() => window.matchMedia('(pointer: fine)').matches)
  const saludoHecho = useRef(false)

  useEffect(() => {
    const el = caja.current
    const lejos = new IntersectionObserver(([e]) => e.isIntersecting && setCerca(true), { rootMargin: '600px 0px' })
    const enPantalla = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting)
        if (e.isIntersecting && !saludoHecho.current) {
          saludoHecho.current = true
          setTimeout(() => setSaludo((n) => n + 1), 400)
        }
      },
      { threshold: 0.3 },
    )
    lejos.observe(el)
    enPantalla.observe(el)
    return () => {
      lejos.disconnect()
      enPantalla.disconnect()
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
              <Robot3D modo={modo} activo={visible} reducido={reducido} saludo={saludo} seguirMouse={conMouse} />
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
