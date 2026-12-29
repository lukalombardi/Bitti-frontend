import { useRef, useState } from 'react'
import { useVideoEnPantalla } from './useVideoEnPantalla.js'

// El equipo trabajando en el campo, dentro de su caja. Sin movimiento queda la imagen.
export default function EscenaEquipo({ id, alt, reducido }) {
  const video = useRef(null)
  const [viva, setViva] = useState(false)
  useVideoEnPantalla(video, !reducido)
  return (
    <span className="eq-escena">
      <img src={`/equipos/${id}-campo.webp`} alt={alt} width="960" height="540" loading="lazy" />
      {!reducido && <video ref={video} className={viva ? 'viva' : ''} onPlaying={() => setViva(true)} src={`/equipos/${id}-campo.mp4`} muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true" />}
    </span>
  )
}
