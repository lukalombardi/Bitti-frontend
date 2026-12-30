import { useEffect, useRef, useState } from 'react'

// Baja el video la primera vez que se ve y lo reproduce solo mientras está en pantalla. Devuelve su dirección.
// Se baja entero porque Cloudflare Pages no entrega archivos por partes (Range): sin eso no se puede
// saltar de un paso a otro y Safari no lo reproduce.
export function useVideoEnPantalla(ref, url, activo, { alBloquear, alFallar } = {}) {
  const [visible, setVisible] = useState(false)
  const [visto, setVisto] = useState(false)
  const [fuente, setFuente] = useState(undefined)
  const avisos = useRef({})
  useEffect(() => {
    avisos.current = { alBloquear, alFallar }
  })

  useEffect(() => {
    let enPantalla = false
    const actualizar = () => {
      setVisible(enPantalla && !document.hidden)
      if (enPantalla) setVisto(true)
    }
    const io = new IntersectionObserver(([e]) => {
      enPantalla = e.isIntersecting
      actualizar()
    }, { threshold: 0.25 })
    io.observe(ref.current)
    document.addEventListener('visibilitychange', actualizar)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', actualizar)
    }
  }, [ref])

  useEffect(() => {
    if (!visto) return
    const corte = new AbortController()
    let local
    fetch(url, { signal: corte.signal })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(r.status))))
      .then((b) => {
        if (corte.signal.aborted) return
        local = URL.createObjectURL(b)
        setFuente(local)
      })
      .catch(() => !corte.signal.aborted && avisos.current.alFallar?.())
    return () => {
      corte.abort()
      if (local) URL.revokeObjectURL(local)
      setFuente(undefined)
    }
  }, [url, visto])

  useEffect(() => {
    const v = ref.current
    if (!fuente) return
    v.muted = true
    if (visible && activo) v.play().catch((e) => e.name === 'NotAllowedError' && avisos.current.alBloquear?.())
    else v.pause()
  }, [ref, fuente, visible, activo])

  return fuente
}
