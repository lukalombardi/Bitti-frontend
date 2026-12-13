import { useEffect, useRef, useState } from 'react'
import { PREGUNTAS } from '../data/contenido.js'
import AgrobotRobot from './agrobot3d/AgrobotRobot.jsx'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import './Faq.css'

export default function Faq() {
  const reducido = useReducedMotion()
  const [abiertas, setAbiertas] = useState(0)
  const [modo, setModo] = useState('reposo')
  const timer = useRef(0)

  // Cuando abrís una pregunta, Agrobot "la contesta" y después se queda explicando.
  function alAbrirCerrar(e) {
    const abierta = e.currentTarget.open
    setAbiertas((n) => Math.max(0, n + (abierta ? 1 : -1)))
    clearTimeout(timer.current)
    if (abierta) {
      setModo('hablando')
      timer.current = setTimeout(() => setModo('explicando'), 1600)
    }
  }

  useEffect(() => {
    if (abiertas === 0) setModo('reposo')
  }, [abiertas])
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <section id="preguntas" className="seccion claro faq">
      <div className="contenedor faq-grilla">
        <div className="faq-lateral">
          <h2 className="titulo">Preguntas frecuentes</h2>
          <p className="bajada">¿Te quedó alguna duda? Abrí una pregunta y Agrobot te la explica.</p>
          <AgrobotRobot modo={modo} reducido={reducido} />
        </div>
        <div className="faq-lista">
          {PREGUNTAS.map((q) => (
            <details key={q.p} className="faq-item" onToggle={alAbrirCerrar}>
              <summary>
                {q.p}
                <span className="faq-icono" aria-hidden="true" />
              </summary>
              <p>{q.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
