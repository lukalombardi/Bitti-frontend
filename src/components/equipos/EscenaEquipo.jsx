import { useRef, useState } from 'react'
import { useVideoEnPantalla } from './useVideoEnPantalla.js'

function Video({ id }) {
  const video = useRef(null)
  const [viva, setViva] = useState(false)
  const fuente = useVideoEnPantalla(video, `/equipos/${id}-campo.mp4`, true)
  return <video ref={video} src={fuente} className={viva ? 'viva' : ''} onPlaying={() => setViva(true)} muted loop playsInline tabIndex={-1} aria-hidden="true" />
}

// El equipo trabajando en el campo, dentro de su caja. Sin movimiento queda la imagen.
export default function EscenaEquipo({ id, alt, reducido }) {
  return (
    <span className="eq-escena">
      <img src={`/equipos/${id}-campo.webp`} alt={alt} width="960" height="540" loading="lazy" />
      {!reducido && <Video id={id} />}
    </span>
  )
}
