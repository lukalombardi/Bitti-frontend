import { GESTION } from '../data/contenido.js'
import CampanaLotes from './campana/CampanaLotes.jsx'
import './Gestion.css'

export default function Gestion() {
  return (
    <section id="gestion" className="seccion claro gestion">
      <div className="contenedor gestion-grilla">
        <div className="gestion-cabecera" data-reveal>
          <p className="gestion-ceja"><span /> Más que monitoreo</p>
          <h2 className="titulo">Y toda la campaña,<br /><span>en orden.</span></h2>
          <p className="bajada">Lo que antes iba al cuaderno queda cargado, a mano de todo el equipo y del ingeniero.</p>
          <CampanaLotes />
        </div>
        <dl className="gestion-lista">
          {GESTION.map((g, i) => (
            <div key={g.nombre} className="gestion-item" data-reveal>
              <dt><span className="gestion-indice" aria-hidden="true">0{i + 1}</span>{g.nombre}<span className="gestion-flecha" aria-hidden="true">↗</span></dt>
              <dd>{g.texto}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
