import { useEffect, useRef, useState } from 'react'
import LogoBitti from './LogoBitti.jsx'
import { acotar, pintarLogo, rebote, suave } from './logoBitti.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import './Splash.css'

// Animación de entrada: el logo se arma en el centro y se convierte en la palabra "bitti".
// Misma línea de tiempo que tenía la intro original (ms).
const T = {
  pop: 380, // entra el cuadrado
  dos: [520, 520], // se parte en 2 rectángulos [inicio, duración]
  logo: [1140, 560], // el derecho se parte en 2 cuadrados y toman color
  palabra: [1950, 1100], // el rectángulo va a la b y los cuadrados a los puntos de las i
  letras: [2400, 1000], // aparece el resto de las letras
}
const FIN_ANIMACION = T.letras[0] + T.letras[1]
const PAUSA = 350 // la palabra queda quieta un instante antes de irse
const SALIDA = 600 // duración del fundido (coincide con Splash.css)

function cuadro(t) {
  let estado
  if (t < T.logo[0] + T.logo[1]) {
    const [d0, dd] = T.dos
    const [l0, ld] = T.logo
    if (t < l0) {
      const k = acotar((t - d0) / dd)
      estado = { de: 'cuadrado', a: 'dos', t: rebote(k), tColor: k }
    } else {
      const k = acotar((t - l0) / ld)
      estado = { de: 'dos', a: 'logo', t: rebote(k), tColor: k }
    }
  } else {
    const m = suave(acotar((t - T.palabra[0]) / T.palabra[1]))
    estado = { de: 'logo', a: 'palabra', t: m, tColor: m }
  }
  const letras = acotar((t - T.letras[0]) / T.letras[1])
  const pop = 0.6 + 0.4 * rebote(acotar(t / T.pop))
  return { ...estado, letras, pop, opacidad: acotar(t / 200) }
}

export default function Splash() {
  const reducido = useReducedMotion()
  const [fase, setFase] = useState(reducido ? 'fin' : 'armando') // armando → saliendo → fin
  const svgRef = useRef(null)

  useEffect(() => {
    if (reducido) return
    const raiz = document.documentElement
    raiz.classList.add('splash-activo')

    const inicio = performance.now()
    let frame = 0
    let salida = 0
    const tick = () => {
      const t = performance.now() - inicio
      if (svgRef.current) pintarLogo(svgRef.current, cuadro(t))
      if (t < FIN_ANIMACION) frame = requestAnimationFrame(tick)
      else salida = window.setTimeout(irse, PAUSA)
    }
    const irse = () => {
      cancelAnimationFrame(frame)
      clearTimeout(salida)
      raiz.classList.remove('splash-activo')
      setFase('saliendo')
      salida = window.setTimeout(() => setFase('fin'), SALIDA)
    }
    // Un clic o una tecla la saltea
    const saltar = () => irse()
    window.addEventListener('keydown', saltar, { once: true })
    window.addEventListener('pointerdown', saltar, { once: true })

    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(salida)
      window.removeEventListener('keydown', saltar)
      window.removeEventListener('pointerdown', saltar)
      raiz.classList.remove('splash-activo')
    }
  }, [reducido])

  if (fase === 'fin') return null

  return (
    <div className={`splash ${fase === 'saliendo' ? 'saliendo' : ''}`} aria-hidden="true">
      <LogoBitti ref={svgRef} className="splash-logo" estado="cuadrado" />
    </div>
  )
}
