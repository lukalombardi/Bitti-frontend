import { useEffect, useState } from 'react'

const consulta = '(prefers-reduced-motion: reduce)'

export function useReducedMotion() {
  const [reducido, setReducido] = useState(() => import.meta.env.SSR || window.matchMedia(consulta).matches)
  useEffect(() => {
    const mq = window.matchMedia(consulta)
    const alCambiar = () => setReducido(mq.matches)
    mq.addEventListener('change', alCambiar)
    return () => mq.removeEventListener('change', alCambiar)
  }, [])
  return reducido
}
