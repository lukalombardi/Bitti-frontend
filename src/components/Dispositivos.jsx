import { DISPOSITIVOS } from '../data/contenido.js'
import './Dispositivos.css'

function Ilustracion({ id }) {
  if (id === 'estaca')
    return (
      <svg viewBox="0 0 240 200" aria-hidden="true">
        <rect x="0" y="70" width="240" height="44" className="capa c1" />
        <rect x="0" y="114" width="240" height="44" className="capa c2" />
        <rect x="0" y="158" width="240" height="42" className="capa c3" />
        <rect x="108" y="18" width="24" height="170" rx="12" className="pieza" />
        <rect x="102" y="10" width="36" height="28" rx="8" className="pieza-clara" />
        {[[92, '10 cm'], [136, '30 cm'], [178, '60 cm']].map(([y, t]) => (
          <g key={t}>
            <circle cx="120" cy={y} r="5" className="sensor" />
            <line x1="132" x2="160" y1={y} y2={y} className="guia" />
            <text x="166" y={y + 4} className="rotulo">{t}</text>
          </g>
        ))}
      </svg>
    )
  if (id === 'collar')
    return (
      <svg viewBox="0 0 240 200" aria-hidden="true">
        <ellipse cx="120" cy="112" rx="70" ry="52" className="correa" />
        <rect x="88" y="34" width="64" height="46" rx="12" className="pieza-clara" />
        <rect x="100" y="46" width="18" height="22" rx="5" className="pieza" />
        <rect x="122" y="46" width="18" height="10" rx="4" className="pieza" />
        <rect x="122" y="58" width="18" height="10" rx="4" className="pieza" />
        <path d="M170 40a26 26 0 0 1 0 36M182 30a42 42 0 0 1 0 56" className="ondas" />
        <circle cx="120" cy="170" r="7" className="sensor" />
      </svg>
    )
  return (
    <svg viewBox="0 0 240 200" aria-hidden="true">
      <rect x="114" y="40" width="12" height="150" rx="6" className="pieza" />
      <rect x="96" y="112" width="48" height="36" rx="10" className="pieza-clara" />
      <rect x="112" y="18" width="16" height="30" rx="8" className="pieza-clara" />
      <path d="M90 22a40 40 0 0 0 0 40M76 10a60 60 0 0 0 0 64M150 22a40 40 0 0 1 0 40M164 10a60 60 0 0 1 0 64" className="ondas" />
      <rect x="40" y="186" width="160" height="6" rx="3" className="guia-suelo" />
    </svg>
  )
}

export default function Dispositivos() {
  return (
    <section id="dispositivos" className="seccion dispositivos">
      <div className="contenedor">
        <div className="disp-cabecera">
          <h2 className="titulo">Tres equipos para mirar el campo sin ir.</h2>
          <p className="bajada">
            Los estamos desarrollando y probando. Buscamos productores que quieran sumarse a las primeras pruebas en su campo.
          </p>
        </div>
        <ul className="disp-lista">
          {DISPOSITIVOS.map((d) => (
            <li key={d.id} className={`disp disp-${d.id}`}>
              <div className="disp-ilustracion">
                <Ilustracion id={d.id} />
              </div>
              <div className="disp-texto">
                <p className="disp-para">{d.para}</p>
                <h3>{d.nombre}</h3>
                <p>{d.texto}</p>
              </div>
            </li>
          ))}
        </ul>
        <a href="#contacto" className="boton disp-cta">
          Quiero probarlos en mi campo
        </a>
      </div>
    </section>
  )
}
