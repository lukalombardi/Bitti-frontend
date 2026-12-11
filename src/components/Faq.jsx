import { PREGUNTAS } from '../data/contenido.js'
import './Faq.css'

export default function Faq() {
  return (
    <section id="preguntas" className="seccion claro faq">
      <div className="contenedor faq-grilla">
        <h2 className="titulo">Preguntas frecuentes</h2>
        <div className="faq-lista">
          {PREGUNTAS.map((q) => (
            <details key={q.p} className="faq-item">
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
