import { PASOS } from '../data/contenido.js'
import './ComoFunciona.css'

export default function ComoFunciona() {
  return (
    <section id="como-funciona" className="seccion claro como">
      <div className="contenedor">
        <h2 className="titulo como-titulo">Lo que pasa en el lote, en tu celular.</h2>
        <ol className="como-pasos">
          {PASOS.map((p, i) => (
            <li key={p.titulo} className="como-paso">
              <span className="como-numero" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
