import { useEffect, useRef } from 'react'

// Reproduce el video solo mientras se ve. Si el navegador no deja (ahorro de batería), avisa con alBloquear.
export function useVideoEnPantalla(ref, activo, alBloquear) {
  const bloqueado = useRef(alBloquear)
  useEffect(() => {
    bloqueado.current = alBloquear
  })
  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.muted = true
    let enPantalla = false
    const actualizar = () => {
      if (activo && enPantalla && !document.hidden) {
        v.play().catch((e) => e.name === 'NotAllowedError' && bloqueado.current?.())
      } else v.pause()
    }
    const io = new IntersectionObserver(([e]) => {
      enPantalla = e.isIntersecting
      actualizar()
    }, { threshold: 0.25 })
    io.observe(v)
    document.addEventListener('visibilitychange', actualizar)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', actualizar)
      v.pause()
    }
  }, [ref, activo])
}
