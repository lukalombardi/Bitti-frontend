import { Fragment, useEffect, useRef } from 'react'

// Lo que hace distinta a la demo del Agrobot: los datos viajan.
// En Cargar, las palabras que dijiste salen de tu mensaje y caen en su renglón de la hoja de carga.
// En Consultar, cada dato sale del robot (tu campo) y llega a la respuesta.
// Acá están las piezas compartidas: marcar palabras dentro de un texto y hacer volar una copia.

// Parte un texto en tramos y envuelve en <mark> los que coinciden con `marcas` (en orden de aparición).
// `visibles` corta el texto en esa cantidad de letras, para escribirlo de a poco.
// Con `reservar`, lo que falta escribir ya ocupa su lugar, invisible: el globo no crece mientras se escribe.
// `props(k)` da los atributos de la marca número k.
export function conMarcas(texto, marcas = [], { visibles = texto.length, props = () => ({}), reservar = false } = {}) {
  const tramos = []
  let desde = 0
  marcas.forEach((m, k) => {
    const buscado = Array.isArray(m) ? m[0] : m
    const i = texto.indexOf(buscado, desde)
    if (i < 0) return
    if (i > desde) tramos.push({ texto: texto.slice(desde, i) })
    tramos.push({ texto: buscado, k })
    desde = i + buscado.length
  })
  if (desde < texto.length) tramos.push({ texto: texto.slice(desde) })

  const salida = []
  let quedan = visibles
  tramos.forEach((t, n) => {
    const ver = Math.max(0, Math.min(quedan, t.texto.length))
    quedan -= t.texto.length
    if (ver === 0 && !reservar) return
    const contenido = (
      <>
        {t.texto.slice(0, ver)}
        {reservar && ver < t.texto.length && <span className="por-escribir">{t.texto.slice(ver)}</span>}
      </>
    )
    salida.push(
      t.k === undefined ? (
        <Fragment key={n}>{contenido}</Fragment>
      ) : (
        <mark key={n} {...props(t.k)}>
          {contenido}
        </mark>
      ),
    )
  })
  return salida
}

// Un texto que se escribe palabra por palabra sin cambiar de tamaño: lo que falta ya ocupa su lugar, invisible.
// Así el chat baja una sola vez por mensaje y el último globo nunca queda cortado contra el cuadro de texto.
export function PorPalabras({ texto, palabras }) {
  const todas = texto.split(' ')
  if (palabras >= todas.length) return texto
  return (
    <>
      {todas.slice(0, palabras).join(' ')}
      <span className="por-escribir">{`${palabras > 0 ? ' ' : ''}${todas.slice(palabras).join(' ')}`}</span>
    </>
  )
}

// Letras visibles cuando se escribieron `palabras` palabras del texto
export const letrasDe = (texto, palabras) => texto.split(' ').slice(0, palabras).join(' ').length

const curva = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

// Hace volar `fantasma` desde `desde` hasta `hasta` por un arco. Los dos extremos son rectángulos
// de pantalla (getBoundingClientRect). `alinear: 'izquierda'` lo apoya al principio del renglón.
// Devuelve la animación, para poder cancelarla.
export function volar({ fantasma, desde, hasta, duracion, alinear = 'centro', escala = [1, 1], aparece = false }) {
  fantasma.classList.add('vuelo')
  document.body.appendChild(fantasma)
  const w = fantasma.offsetWidth
  const h = fantasma.offsetHeight
  const x0 = desde.left + desde.width / 2
  const y0 = desde.top + desde.height / 2
  const x1 = alinear === 'izquierda' ? hasta.left + (w * escala[1]) / 2 : hasta.left + hasta.width / 2
  const y1 = hasta.top + hasta.height / 2
  const dx = x1 - x0
  const dy = y1 - y0
  const largo = Math.hypot(dx, dy) || 1
  // El arco se abre hacia arriba, perpendicular al viaje
  let nx = -dy / largo
  let ny = dx / largo
  if (ny > 0) {
    nx = -nx
    ny = -ny
  }
  const alto = Math.min(150, Math.max(36, largo * 0.28))
  const cx = (x0 + x1) / 2 + nx * alto
  const cy = (y0 + y1) / 2 + ny * alto
  const giro = dx >= 0 ? -7 : 7

  const N = 24
  const cuadros = []
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const u = curva(t)
    const x = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u ** 2 * x1
    const y = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u ** 2 * y1
    const s = escala[0] + (escala[1] - escala[0]) * u + Math.sin(u * Math.PI) * 0.08
    const r = Math.sin(u * Math.PI) * giro
    let opacidad = 1
    if (aparece) opacidad = Math.min(1, t / 0.12)
    if (t > 0.86) opacidad = Math.min(opacidad, (1 - t) / 0.14)
    cuadros.push({
      offset: t,
      opacity: opacidad,
      transform: `translate(${x - w / 2}px, ${y - h / 2}px) scale(${s}) rotate(${r}deg)`,
    })
  }
  const anim = fantasma.animate(cuadros, { duration: duracion, easing: 'linear', fill: 'forwards' })
  const sacar = () => fantasma.remove()
  anim.onfinish = sacar
  anim.oncancel = sacar
  return anim
}

// Lanza un vuelo cada vez que `lanzados` sube. `crear(k)` arma el vuelo número k
// ({ fantasma, desde, hasta, ...opciones }) o devuelve null si no hay de dónde salir.
// Al cambiar `clave` (otro ejemplo u otra vuelta) o al apagarse (cambio de modo) se cancelan los vuelos en curso.
export function useVuelos({ lanzados, clave, crear, apagado }) {
  const hechos = useRef(0)
  const enCurso = useRef(new Set())
  const crearRef = useRef(crear)
  crearRef.current = crear

  useEffect(() => {
    const vuelos = enCurso.current
    hechos.current = 0
    return () => {
      vuelos.forEach((a) => a.cancel())
      vuelos.clear()
    }
  }, [clave, apagado])

  useEffect(() => {
    if (apagado) {
      hechos.current = lanzados
      return
    }
    if (lanzados < hechos.current) hechos.current = lanzados
    while (hechos.current < lanzados) {
      const k = hechos.current++
      const vuelo = crearRef.current(k)
      if (!vuelo) continue
      const anim = volar(vuelo)
      enCurso.current.add(anim)
      anim.finished.then(
        () => enCurso.current.delete(anim),
        () => enCurso.current.delete(anim),
      )
    }
  }, [lanzados, clave, apagado])
}

// ---------- Íconos de las fuentes de datos (Consultar) ----------

export function IconoFuente({ tipo }) {
  const trazos = {
    // Estaca clavada en el suelo
    estaca: (
      <>
        <rect x="9.5" y="3" width="5" height="6" rx="1.5" />
        <path d="M12 9v9.5M9.5 18.5 12 21l2.5-2.5M4 15.5h4M16 15.5h4" />
      </>
    ),
    // Collar: correa con la cajita
    collar: (
      <>
        <path d="M5.5 9.5a6.5 4.5 0 0 0 13 0" />
        <rect x="9" y="12.5" width="6" height="6" rx="1.6" />
        <path d="M5.5 9.5V7M18.5 9.5V7" />
      </>
    ),
    // Cerca: dos postes y alambres
    cerca: <path d="M6 5v15M18 5v15M3 9h18M3 14h18" />,
    // Galpón
    galpon: (
      <>
        <path d="M3.5 10 12 4.5l8.5 5.5V20h-17Z" />
        <path d="M9 20v-6h6v6" />
      </>
    ),
    // Registro: planilla con renglones
    registro: (
      <>
        <rect x="5" y="3.5" width="14" height="17" rx="2.5" />
        <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
      </>
    ),
    // Pronóstico: nube
    pronostico: <path d="M7 18.5h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.6A3.2 3.2 0 0 0 7 18.5Z" />,
  }
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {trazos[tipo] ?? trazos.registro}
    </svg>
  )
}
