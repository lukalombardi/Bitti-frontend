import { useState } from 'react'
import { CAMPOS } from '../data/campos.js'
import './MapaCampos.css'

// Rodeo de ejemplo dentro del potrero (proporciones 0..1)
const RODEO = [
  [0.3, 0.2], [0.6, 0.15], [0.45, 0.35], [0.25, 0.5], [0.7, 0.45], [0.5, 0.6], [0.3, 0.75], [0.65, 0.8], [0.5, 0.88], [0.75, 0.3],
]

function Campo({ campo, activo, atenuado, onElegir }) {
  const [ox, oy] = campo.origen
  const ancho = Math.max(...campo.lotes.map(([x, , w]) => x + w))
  const nAlertas = campo.alertas.length
  return (
    <g
      className={`mapa-campo ${activo ? 'activo' : ''} ${atenuado ? 'atenuado' : ''}`}
      transform={`translate(${ox} ${oy})`}
      onClick={onElegir}
    >
      {campo.lotes.map(([x, y, w, h, estado], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} rx="14" className={`mapa-lote ${estado}`} />
          {estado === 'potrero' &&
            RODEO.map(([px, py], j) => <circle key={j} cx={x + px * w} cy={y + py * h} r="3.5" className="mapa-vaca" />)}
        </g>
      ))}
      {campo.vacaAfuera && (
        <g>
          <circle cx={campo.vacaAfuera[0]} cy={campo.vacaAfuera[1]} r="11" className="mapa-pulso" />
          <circle cx={campo.vacaAfuera[0]} cy={campo.vacaAfuera[1]} r="5" className="mapa-vaca-afuera" />
        </g>
      )}
      <g transform={`translate(0 ${Math.max(...campo.lotes.map(([, y, , h]) => y + h)) + 30})`}>
        <text className="mapa-nombre">{campo.nombre}</text>
        {nAlertas > 0 && (
          <g transform={`translate(${ancho - 14} -6)`}>
            <circle r="13" className="mapa-badge" />
            <text className="mapa-badge-num" textAnchor="middle" y="5">
              {nAlertas}
            </text>
          </g>
        )}
      </g>
    </g>
  )
}

export default function MapaCampos() {
  const [elegido, setElegido] = useState('todos')
  const campo = CAMPOS.find((c) => c.id === elegido)
  const totalAlertas = CAMPOS.reduce((n, c) => n + c.alertas.length, 0)

  return (
    <section id="campos" className="seccion mapa">
      <div className="contenedor">
        <div className="mapa-cabecera">
          <h2 className="titulo">Todos tus campos en un mapa.</h2>
          <p className="bajada">
            Al entrar a Mi campo ves cada establecimiento con sus lotes y sus alertas. Tocás uno y entrás directo.
          </p>
        </div>

        <div className="mapa-app">
          <div className="mapa-selector" role="radiogroup" aria-label="Elegí un campo">
            {[{ id: 'todos', nombre: 'Todos' }, ...CAMPOS].map((c) => (
              <button
                key={c.id}
                role="radio"
                aria-checked={elegido === c.id}
                className="mapa-opcion"
                onClick={() => setElegido(c.id)}
              >
                {c.nombre}
                {c.alertas?.length > 0 && <span className="mapa-opcion-alerta" role="img" aria-label={`${c.alertas.length} alerta`} />}
              </button>
            ))}
          </div>

          <div className="mapa-cuerpo">
            <svg className="mapa-lienzo" viewBox="0 0 1000 620" role="img" aria-label="Mapa de ejemplo con tres campos: La Esperanza, El Molino y Santa Rita.">
              <defs>
                <pattern id="cuadricula" width="50" height="50" patternUnits="userSpaceOnUse">
                  <path d="M50 0H0V50" fill="none" className="mapa-cuadricula" />
                </pattern>
              </defs>
              <rect width="1000" height="620" fill="url(#cuadricula)" />
              <path d="M-20 350 C 160 336, 260 362, 380 346 S 640 330, 780 344 S 940 356, 1020 342" className="mapa-arroyo" />
              <path d="M0 64 H1000 M520 0 V620 M0 560 H1000" className="mapa-camino" />
              {CAMPOS.map((c) => (
                <Campo
                  key={c.id}
                  campo={c}
                  activo={elegido === c.id}
                  atenuado={elegido !== 'todos' && elegido !== c.id}
                  onElegir={() => setElegido(c.id)}
                />
              ))}
            </svg>

            <aside className="mapa-panel" aria-live="polite">
              {campo ? (
                <>
                  <h3>{campo.nombre}</h3>
                  <dl className="mapa-datos">
                    <div>
                      <dt>Superficie</dt>
                      <dd>{campo.hectareas} ha</dd>
                    </div>
                    <div>
                      <dt>Lotes</dt>
                      <dd>{campo.lotes.length}</dd>
                    </div>
                    <div>
                      <dt>Dispositivos</dt>
                      <dd>{campo.dispositivos}</dd>
                    </div>
                  </dl>
                  {campo.alertas.length ? (
                    <ul className="mapa-alertas">
                      {campo.alertas.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mapa-ok">Todo en orden. Última lectura hace 4 minutos.</p>
                  )}
                </>
              ) : (
                <>
                  <h3>3 campos, 860 ha</h3>
                  <p className="mapa-resumen">
                    {totalAlertas} alertas para mirar hoy. Elegí un campo en el mapa o arriba para ver el detalle.
                  </p>
                  <ul className="mapa-alertas">
                    {CAMPOS.flatMap((c) => c.alertas.map((a) => <li key={a}>{a}</li>))}
                  </ul>
                </>
              )}
            </aside>
          </div>
          <p className="nota mapa-nota">Campos y datos de ejemplo.</p>
        </div>
      </div>
    </section>
  )
}
