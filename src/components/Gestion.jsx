import { GESTION } from '../data/contenido.js'
import './Gestion.css'

function Campana() {
  return (
    <div className="gestion-vista" aria-label="Vista ilustrativa de una campaña">
      <div className="gestion-vista-barra"><span className="gestion-vista-marca">bitti</span><span>Mi campaña</span><span className="gestion-vista-demo">Ejemplo</span></div>
      <div className="gestion-vista-cuerpo">
        <div className="gestion-parcela" aria-hidden="true">
          <svg viewBox="0 0 300 210" fill="none">
            <defs><pattern id="gestion-surcos" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0 0V10" stroke="#76964f" strokeWidth="3" /></pattern></defs>
            <path d="m36 100 110-63 115 63v18l-112 64-113-64Z" fill="#9bab86" />
            <path d="m149 164 112-64v18l-112 64Z" fill="#6d8564" />
            <path d="m36 100 110-63 115 63-112 64Z" fill="#c4d7a5" />
            <path d="m46 100 100-56 103 56-101 56Z" fill="url(#gestion-surcos)" />
            <path d="m94 69 110 63M93 132l111-63" stroke="#edf0de" strokeWidth="5" />
            <path d="M148 100V56" stroke="#2b5344" strokeWidth="2" strokeDasharray="3 4" />
            <circle cx="148" cy="100" r="5" fill="#294d3d" />
            <circle className="gestion-pulso" cx="148" cy="100" r="12" stroke="#406a3e" opacity=".4" />
            <rect x="120" y="30" width="57" height="26" rx="7" fill="#183b32" />
            <text x="148" y="47" textAnchor="middle" fill="#e5efd9" fontSize="10" fontFamily="sans-serif">Lote 01</text>
          </svg>
        </div>
        <div className="gestion-actividad">
          <p>Todo queda registrado</p>
          <span><i /> Siembra</span><span><i /> Fertilización</span><span><i /> Cosecha</span>
        </div>
      </div>
      <div className="gestion-vista-pie"><span className="gestion-archivo-icono" aria-hidden="true">↗</span> La historia de tu campo, en un solo lugar.</div>
    </div>
  )
}

export default function Gestion() {
  return (
    <section id="gestion" className="seccion claro gestion">
      <div className="contenedor gestion-grilla">
        <div className="gestion-cabecera" data-reveal>
          <p className="gestion-ceja"><span /> Más que monitoreo</p>
          <h2 className="titulo">Y toda la campaña,<br /><span>en orden.</span></h2>
          <p className="bajada">Lo que antes iba al cuaderno queda cargado, a mano de todo el equipo y del ingeniero.</p>
          <Campana />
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
