import { useEffect, useRef, useState } from 'react'
import { EJEMPLOS } from '../data/agrobot.js'
import Adjunto from './AgrobotAdjuntos.jsx'
import AgrobotRobot from './agrobot3d/AgrobotRobot.jsx'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import './Agrobot.css'

const VEL_TIPEO = 38 // ms por letra
const VEL_PALABRA = 55 // ms por palabra
const PAUSA_LECTURA = 5200 // ms con la respuesta completa antes de pasar al siguiente

// Fases: espera → escribiendo → pensando → respondiendo → listo
export default function Agrobot() {
  const reducido = useReducedMotion()
  const [indice, setIndice] = useState(0)
  const [fase, setFase] = useState('espera')
  const [letras, setLetras] = useState(0)
  const [palabras, setPalabras] = useState(0)
  const [visible, setVisible] = useState(false)
  const [pausado, setPausado] = useState(false)
  const ventanaRef = useRef(null)

  const ejemplo = EJEMPLOS[indice]
  const palabrasRespuesta = ejemplo.respuesta.split(' ')

  // Arranca recién cuando la ventana entra en pantalla
  useEffect(() => {
    const el = ventanaRef.current
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  // Secuencia de cada ejemplo
  useEffect(() => {
    if (reducido) {
      setFase('listo')
      setLetras(ejemplo.pregunta.length)
      setPalabras(palabrasRespuesta.length)
      return
    }
    if (!visible) return

    let timer
    if (fase === 'espera') {
      timer = setTimeout(() => setFase('escribiendo'), 500)
    } else if (fase === 'escribiendo') {
      if (letras < ejemplo.pregunta.length) timer = setTimeout(() => setLetras((n) => n + 1), VEL_TIPEO)
      else timer = setTimeout(() => setFase('pensando'), 420)
    } else if (fase === 'pensando') {
      timer = setTimeout(() => setFase('respondiendo'), 900)
    } else if (fase === 'respondiendo') {
      if (palabras < palabrasRespuesta.length) timer = setTimeout(() => setPalabras((n) => n + 1), VEL_PALABRA)
      else timer = setTimeout(() => setFase('listo'), 200)
    } else if (fase === 'listo' && !pausado && visible) {
      timer = setTimeout(() => irA((indice + 1) % EJEMPLOS.length), PAUSA_LECTURA)
    }
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase, letras, palabras, visible, pausado, indice, reducido])

  function irA(i) {
    setIndice(i)
    setLetras(0)
    setPalabras(0)
    setFase(reducido ? 'listo' : 'espera')
  }

  const enviada = ['pensando', 'respondiendo', 'listo'].includes(fase)
  const textoInput = fase === 'escribiendo' ? ejemplo.pregunta.slice(0, letras) : ''
  const mostrarRespuesta = fase === 'respondiendo' || fase === 'listo'
  const modoRobot =
    { escribiendo: 'escuchando', pensando: 'pensando', respondiendo: 'hablando', listo: ejemplo.reaccion }[fase] ?? 'reposo'

  return (
    <section id="agrobot" className="seccion agrobot">
      <div className="contenedor">
        <p className="seccion-indice">02 / Inteligencia para tu día a día</p>
        <div className="agrobot-cabecera">
          <h2 className="titulo">Preguntale a tu campo.</h2>
          <p className="bajada">
            Agrobot conoce tus lotes, tu rodeo y tus campañas. Le escribís como a una persona y te contesta con los datos
            de tu campo.
          </p>
        </div>

        <div
          className="agrobot-escenario"
          onMouseEnter={() => setPausado(true)}
          onMouseLeave={() => setPausado(false)}
          onFocus={() => setPausado(true)}
          onBlur={() => setPausado(false)}
        >
          <div className="agrobot-demo">
          <div className="ventana" ref={ventanaRef}>
            <div className="ventana-barra">
              <span className="ventana-titulo">
                <span className="ventana-avatar" aria-hidden="true" />
                Agrobot
              </span>
              <span className="ventana-campo">La Esperanza</span>
            </div>

            <div className="ventana-chat" aria-live="polite" aria-atomic="false">
              {enviada && (
                <p className="msj msj-usuario" key={`p-${ejemplo.id}`}>
                  {ejemplo.pregunta}
                </p>
              )}
              {fase === 'pensando' && (
                <p className="msj msj-bot pensando" aria-label="Agrobot está escribiendo">
                  <span />
                  <span />
                  <span />
                </p>
              )}
              {mostrarRespuesta && (
                <div className="msj msj-bot" key={`r-${ejemplo.id}`}>
                  <p>{palabrasRespuesta.slice(0, palabras).join(' ')}</p>
                  {fase === 'listo' && <Adjunto adjunto={ejemplo.adjunto} />}
                </div>
              )}
            </div>

            <div className="ventana-input" aria-hidden="true">
              <span className={`ventana-texto ${textoInput ? '' : 'vacio'}`}>
                {textoInput || 'Preguntale algo a tu campo'}
                {fase === 'escribiendo' && <span className="cursor" />}
              </span>
              <span className={`ventana-enviar ${fase === 'escribiendo' && letras === ejemplo.pregunta.length ? 'activo' : ''}`}>
                <svg viewBox="0 0 20 20" width="18" height="18">
                  <path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
          </div>
          <AgrobotRobot modo={modoRobot} reducido={reducido} />
          </div>

          <div className="agrobot-ejemplos" role="tablist" aria-label="Ejemplos de preguntas">
            {EJEMPLOS.map((e, i) => (
              <button
                key={e.id}
                role="tab"
                aria-selected={i === indice}
                className="ejemplo-tab"
                onClick={() => irA(i)}
              >
                {e.pestana}
                {i === indice && fase === 'listo' && !pausado && !reducido && (
                  <span className="ejemplo-progreso" style={{ animationDuration: `${PAUSA_LECTURA}ms` }} />
                )}
              </button>
            ))}
          </div>
          <p className="nota agrobot-nota">Demo con datos de ejemplo. Pronto vas a poder probarlo con tu campo.</p>
        </div>
      </div>
    </section>
  )
}
