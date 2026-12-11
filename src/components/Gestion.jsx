import { GESTION } from '../data/contenido.js'
import './Gestion.css'

export default function Gestion() {
  return (
    <section id="gestion" className="seccion claro gestion">
      <div className="contenedor gestion-grilla">
        <div className="gestion-cabecera">
          <h2 className="titulo">Y toda la campaña, en orden.</h2>
          <p className="bajada">Lo que antes iba al cuaderno queda cargado, a mano de todo el equipo y del ingeniero.</p>
        </div>
        <dl className="gestion-lista">
          {GESTION.map((g) => (
            <div key={g.nombre} className="gestion-item">
              <dt>{g.nombre}</dt>
              <dd>{g.texto}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
