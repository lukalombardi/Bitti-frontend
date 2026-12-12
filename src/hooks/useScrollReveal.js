import { useEffect } from 'react'
import { useReducedMotion } from './useReducedMotion.js'

// Content stays visible by default. Animate only elements entering from below.
export function useScrollReveal() {
  const reducido = useReducedMotion()
  useEffect(() => {
    if (reducido || !('IntersectionObserver' in window)) return
    const animaciones = new Set()
    const observer = new IntersectionObserver((entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue
        observer.unobserve(entrada.target)
        const animacion = entrada.target.animate([
          { opacity: 0, transform: 'translateY(26px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 800, easing: 'cubic-bezier(.2,.8,.2,1)' })
        animaciones.add(animacion)
        animacion.onfinish = () => animaciones.delete(animacion)
      }
    }, { threshold: 0.12 })
    document.querySelectorAll('[data-reveal], .agrobot-cabecera, .agrobot-demo, .eq-cabecera, .eq-zona, .faq-grilla, .contacto-grilla').forEach((el) => {
      if (el.getBoundingClientRect().top >= window.innerHeight) observer.observe(el)
    })
    return () => { observer.disconnect(); animaciones.forEach((animacion) => animacion.cancel()) }
  }, [reducido])
}
