import { useEffect, useRef, useState } from 'react'
import { useVideoEnPantalla } from './useVideoEnPantalla.js'

function Icono({ tipo }) {
  const d = {
    ant: 'M14.5 6 8.5 12l6 6',
    sig: 'm9.5 6 6 6-6 6',
    pausa: 'M9 6.5v11M15 6.5v11',
    seguir: 'M8.5 6.2v11.6L18 12z',
  }[tipo]
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d={d} fill={tipo === 'seguir' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// La historia del equipo en video, con el relato sincronizado: cada paso empieza en pasos[i].t segundos.
export default function AnimEquipo({ equipo, reducido }) {
  const { id, pasos } = equipo
  const video = useRef(null)
  const [paso, setPaso] = useState(0)
  const [pausado, setPausado] = useState(reducido)
  const [error, setError] = useState(false)

  useEffect(() => setPausado(reducido), [reducido])
  const fuente = useVideoEnPantalla(video, `/equipos/${id}-historia.mp4`, !pausado, {
    alBloquear: () => setPausado(true),
    alFallar: () => setError(true),
  })

  function alAvanzar() {
    const v = video.current
    if (!v || v.seeking) return
    setPaso(Math.max(0, pasos.findLastIndex((p) => p.t <= v.currentTime + 0.05)))
  }

  function ir(i) {
    const j = (i + pasos.length) % pasos.length
    setPaso(j)
    if (video.current) video.current.currentTime = pasos[j].t
  }

  const actual = pasos[paso]

  return (
    <div className="anim">
      <div className="anim-escenario">
        <video
          ref={video}
          src={fuente}
          poster={`/equipos/${id}-historia.webp`}
          width="1280"
          height="720"
          muted
          loop
          playsInline
          aria-label={`Animación: cómo trabaja ${equipo.nombre}`}
          onLoadedMetadata={() => paso > 0 && ir(paso)}
          onTimeUpdate={alAvanzar}
          onError={() => setError(true)}
        />
        <p className="anim-sello">{fuente || error ? 'Animación ilustrativa' : 'Cargando la animación…'}</p>
      </div>

      <div className="anim-relato">
        <div className="anim-texto" aria-live={pausado ? 'polite' : 'off'}>
          <p className="anim-n">
            Paso {paso + 1} de {pasos.length}
          </p>
          <h4>{actual.titulo}</h4>
          <p>{actual.texto}</p>
          {error && <p className="anim-error">No pudimos cargar el video. Podés leer los pasos igual.</p>}
        </div>
        <div className="anim-controles">
          <button type="button" className="anim-boton" onClick={() => ir(paso - 1)} aria-label="Paso anterior" title="Paso anterior">
            <Icono tipo="ant" />
          </button>
          <button type="button" className="anim-boton" onClick={() => setPausado(!pausado)} aria-label={pausado ? 'Seguir la animación' : 'Pausar la animación'} title={pausado ? 'Seguir' : 'Pausar'}>
            <Icono tipo={pausado ? 'seguir' : 'pausa'} />
          </button>
          <button type="button" className="anim-boton" onClick={() => ir(paso + 1)} aria-label="Paso siguiente" title="Paso siguiente">
            <Icono tipo="sig" />
          </button>
          <ol className="anim-puntos">
            {pasos.map((p, i) => (
              <li key={p.titulo}>
                <button type="button" aria-label={`Ir al paso ${i + 1}: ${p.titulo}`} aria-current={i === paso ? 'step' : undefined} onClick={() => ir(i)} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}
