// La vaca en miniatura del collar: cajas convexas ordenadas por profundidad.
import { iso, depthOf, extrude, solidSvg } from './motor.js'

export function vacaSvg(v, P) {
  const K = P.scale
  const k = 1.5, c = Math.cos(v.a) * k, s = Math.sin(v.a) * k, q = (f, l) => [v.x + f * c - l * s, v.y + f * s + l * c]
  const caja = (f0, f1, l, z, h, o = {}) => {
    const r = Math.min(l, (f1 - f0) / 2) * 0.55
    const ps = [[f0 + r, -l], [f1 - r, -l], [f1, -l + r], [f1, l - r], [f1 - r, l], [f0 + r, l], [f0, l - r], [f0, -l + r]].map(([f, y]) => q(f, y + (o.y ?? 0)))
    const m = q((f0 + f1) / 2, o.y ?? 0)
    return { d: depthOf([...m, 2 + (z - 2 + h / 2) * k], P), svg: solidSvg(extrude(ps, 2 + (z - 2) * k, h * k, P), { tone: 'hi' }), clase: o.clase }
  }
  const patas = [[-8, 2.6], [-8, -2.6], [5, 2.6], [5, -2.6]].map(([f, y]) => caja(f - 1.1, f + 1.1, 1.1, 2, 8, { y }))
  const resto = [
    caja(-10, 7, 4.6, 9, 9), caja(6, 10.5, 2.7, 11, 8.5), caja(9.6, 16, 2.1, 12.5, 6.5),
    caja(10, 11.4, 1, 18, 1.6, { y: 2.6 }), caja(10, 11.4, 1, 18, 1.6, { y: -2.6 }),
    caja(7.4, 9.6, 3.3, 10.4, 9.6, { clase: 'collarito ' + (v.col ?? '') }), caja(7, 10, 1.8, 20, 2.6, { clase: 'collarito ' + (v.col ?? '') }),
  ]
  const [sx, sy] = iso([v.x, v.y, 2], P)
  const or = (l) => l.sort((a, b) => a.d - b.d).map((p) => (p.clase ? `<g class="${p.clase}">${p.svg}</g>` : p.svg)).join('')
  return `<ellipse class="sombra" cx="${sx}" cy="${sy}" rx="${20 * K}" ry="${12 * K}"/>` + or(patas) + or(resto)
}
