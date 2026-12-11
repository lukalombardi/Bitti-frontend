// Geometría compartida del logo y de la palabra "bitti", en las coordenadas de Bitti.jpg (1600 × 900).
// La palabra se arma con piezas que salen del logo:
//   - el rectángulo (l) se vuelve el palo de la b
//   - el cuadrado de arriba (rt) y el de abajo (rb) se vuelven los puntos de las dos i

export const VB = { x: 640, y: 296, w: 640, h: 300 } // recorte del SVG

export const LIMA = '#8ACC2C'
export const LIMA_CLARA = '#CCF46D'
export const VERDE = '#2F9E6B'
export const HUESO = '#F0F2E8'

// Caja del ícono cuando está centrado sobre la palabra
export const ICONO = { x: 836, y: 325, lado: 250 }
const k = ICONO.lado / 600
const R = 42 * k

// Estados del ícono en su grilla de 600 (igual que LogoMark) → coordenadas de la palabra
const grilla = (x, y, w, h) => [ICONO.x + x * k, ICONO.y + y * k, w * k, h * k]

// [x, y, ancho, alto, radio, color]
export const ESTADOS = {
  cuadrado: {
    rb: [...grilla(0, 0, 600, 600), R, LIMA],
    rt: [...grilla(0, 0, 600, 600), R, LIMA],
    l: [...grilla(0, 0, 600, 600), R, LIMA],
  },
  dos: {
    rb: [...grilla(222, 300, 378, 300), R, LIMA],
    rt: [...grilla(222, 0, 378, 600), R, LIMA],
    l: [...grilla(0, 0, 186, 600), R, LIMA],
  },
  logo: {
    rb: [...grilla(222, 318, 378, 282), R, VERDE],
    rt: [...grilla(222, 0, 378, 281), R, LIMA_CLARA],
    l: [...grilla(0, 0, 186, 600), R, LIMA],
  },
  palabra: {
    l: [670, 335, 53, 237, 3, HUESO], // palo de la b
    rt: [865, 328, 52, 52, 9, LIMA_CLARA], // punto de la primera i
    rb: [1198, 328, 52, 52, 9, LIMA_CLARA], // punto de la segunda i
  },
}

export const PIEZAS = ['rb', 'rt', 'l']

// Resto de las letras: aparecen alrededor de las piezas que viajaron
const tPath = (dx) =>
  `M${955 + dx},352 H${1008 + dx} V403 H${1045 + dx} V448 H${1008 + dx} V506 ` +
  `Q${1008 + dx},527 ${1026 + dx},527 Q${1036 + dx},527 ${1043 + dx},521 L${1058 + dx},561 ` +
  `Q${1040 + dx},575 ${1015 + dx},575 Q${955 + dx},575 ${955 + dx},512 V448 H${928 + dx} V403 H${955 + dx} Z`

export const LETRAS = [
  // panza de la b (anillo)
  { id: 'b', d: 'M700,486 a74,88 0 1,0 148,0 a74,88 0 1,0 -148,0 Z M724,483 a33,42 0 1,1 66,0 a33,42 0 1,1 -66,0 Z' },
  { id: 'i1', d: 'M865,403 h52 v169 h-52 Z' },
  { id: 't1', d: tPath(0) },
  { id: 't2', d: tPath(127) },
  { id: 'i2', d: 'M1198,403 h52 v169 h-52 Z' },
]

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
export const mezclar = (a, b, t) => {
  const [ra, ga, ba] = hex(a)
  const [rb, gb, bb] = hex(b)
  return `rgb(${Math.round(ra + (rb - ra) * t)}, ${Math.round(ga + (gb - ga) * t)}, ${Math.round(ba + (bb - ba) * t)})`
}

export const acotar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const rebote = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2)
export const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Pinta el SVG del logo.
 * @param {SVGSVGElement} svg
 * @param {{ de: string, a: string, t: number, tColor?: number, letras: number, pop?: number, opacidad?: number }} p
 */
export function pintarLogo(svg, { de, a, t, tColor = t, letras, pop = 1, opacidad = 1 }) {
  if (!svg) return
  for (const pieza of PIEZAS) {
    const el = svg.querySelector(`[data-pieza="${pieza}"]`)
    const A = ESTADOS[de][pieza]
    const B = ESTADOS[a][pieza]
    const v = (i) => A[i] + (B[i] - A[i]) * t
    el.setAttribute('x', v(0))
    el.setAttribute('y', v(1))
    el.setAttribute('width', Math.max(0, v(2)))
    el.setAttribute('height', Math.max(0, v(3)))
    el.setAttribute('rx', Math.max(0, v(4)))
    el.setAttribute('fill', mezclar(A[5], B[5], acotar(tColor)))
  }
  const cx = ICONO.x + ICONO.lado / 2
  const cy = ICONO.y + ICONO.lado / 2
  const grupo = svg.querySelector('[data-grupo="piezas"]')
  grupo.setAttribute('transform', `translate(${cx} ${cy}) scale(${pop}) translate(${-cx} ${-cy})`)
  grupo.setAttribute('opacity', opacidad)

  LETRAS.forEach((letra, i) => {
    const el = svg.querySelector(`[data-letra="${letra.id}"]`)
    const local = acotar((letras - i * 0.1) / 0.6)
    el.setAttribute('opacity', local)
    el.setAttribute('transform', `translate(0 ${(1 - suave(local)) * 24})`)
  })
}
