import { EQUIPO } from '../data/contenido.js'
import './Nosotros.css'

const CAMINOS = {
  chip: 'M7 6h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1ZM10 10h4v4h-4zM9 6V3m3 3V3m3 3V3M9 21v-3m3 3v-3m3 3v-3M6 9H3m3 3H3m3 3H3M21 9h-3m3 3h-3m3 3h-3',
  engranaje: 'M10.31 5.21L10.51 2.62L13.49 2.62L13.69 5.21L15.61 6.00L17.58 4.31L19.69 6.42L18.00 8.39L18.79 10.31L21.38 10.51L21.38 13.49L18.79 13.69L18.00 15.61L19.69 17.58L17.58 19.69L15.61 18.00L13.69 18.79L13.49 21.38L10.51 21.38L10.31 18.79L8.39 18.00L6.42 19.69L4.31 17.58L6.00 15.61L5.21 13.69L2.62 13.49L2.62 10.51L5.21 10.31L6.00 8.39L4.31 6.42L6.42 4.31L8.39 6.00ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  maletin: 'M4.5 7.5h15a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18V9a1.5 1.5 0 0 1 1.5-1.5ZM8.5 7.5V6A1.5 1.5 0 0 1 10 4.5h4A1.5 1.5 0 0 1 15.5 6v1.5M3 12.5h7m4 0h7M10 11h4v3h-4z',
}

function Icono({ nombre }) {
  return (
    <svg className="nosotros-icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={CAMINOS[nombre]} />
    </svg>
  )
}

// Cada integrante es un "lote" del mismo campo, con el ícono de su rol en la esquina.
export default function Nosotros() {
  return (
    <section id="nosotros" className="seccion nosotros" aria-labelledby="nosotros-titulo">
      <div className="contenedor">
        <div className="nosotros-cabecera" data-reveal>
          <h2 id="nosotros-titulo" className="titulo">Somos tres, y cada uno <span>tiene su lote.</span></h2>
          <p className="nosotros-resumen">
            BITTI nació de AgroControl, el sistema de gestión agrícola que desarrollamos como trabajo final de la facultad. Ahora le sumamos equipos propios y un asistente.
          </p>
        </div>
        <ul className="nosotros-equipo" data-reveal>
          {EQUIPO.map((p) => (
            <li key={p.nombre} className="nosotros-persona">
              <div className="nosotros-lote">
                <Icono nombre={p.icono} />
                <img src={p.foto} alt={`Retrato de ${p.nombre}`} width="800" height="800" loading="lazy" decoding="async" />
              </div>
              <div className="nosotros-datos">
                <h3>{p.nombre}</h3>
                <p className="nosotros-cargo">Co-founder · {p.cargo}</p>
                <p className="nosotros-rol">{p.rol}</p>
                <p className="nosotros-texto">{p.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
