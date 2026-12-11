// "Un día en el campo" del collar, adaptado de collar.html (figura 3).
import '../iso.css'
// La lógica de las escenas es la original; acá solo se monta dentro de un
// contenedor y avisa los cambios hacia React.
import { iso, depthOf, ring } from './motor.js'
import { vacaSvg } from './vaca.js'
import MAQUETA from './maqueta.js'

const F3 = {
  P: { origin: [455.22938778667304, 300.5573407034793], scale: 1.1693266571708127, azimuth: 45, elevation: 40 },
  V: { x0: -80, x1: 140, y0: -62, y1: 86 },
  antena: [-205, -128, 98],
  tel: [-192, 92],
  cable: [[-192, 57, 3], [-192, -68, 0], [-205, -111, 3]],
}

export const PASOS = [
  { t: 'Dibujás el perímetro', x: 'En el celular. La app revisa que tenga agua, que no pise rutas ni vecinos y que quede dentro del alambrado.', s: 7 },
  { t: 'Viaja hasta cada collar', x: 'Del celular a la estación y de ahí a los collares. Cada collar escucha después de transmitir: puede tardar hasta 5 minutos.', s: 10 },
  { t: 'Se acerca al borde: suena y gira', x: 'A 15 metros del borde empieza bajito y va subiendo. La vaca gira y el collar se calla al instante.', s: 17 },
  { t: 'No hace caso: pulso, hoy bloqueado', x: 'Así funcionaría solo si un veterinario lo habilita. Hoy viene desactivado: el collar avisa con sonido.', s: 24 },
  { t: 'Está afuera: el sonido la guía', x: 'Afuera nunca hay pulso. Suena del lado contrario al que tiene que girar. Cuando camina hacia adentro, se calla.', s: 18 },
  { t: 'Apagar siempre gana', x: 'Cualquiera puede apagarlo desde la app, tarda hasta 5 minutos. La llave del collar es inmediata.', s: 8 },
]

export function montarCollar(contenedor, { reducido = false, alPaso = () => {}, alLeer = () => {} } = {}) {
  contenedor.insertAdjacentHTML('beforeend', `<div class="iso collar-iso">${MAQUETA}</div>`)
  const raiz = contenedor.lastElementChild
  const svg = raiz.querySelector('svg')
  svg.removeAttribute('class')
  svg.setAttribute('class', 'iso-svg')
  const e = Object.fromEntries([...svg.querySelectorAll('[data-e]')].map((x) => [x.dataset.e, x]))
  const { P, V } = F3
  const M = 0.5 // metros por unidad
  const at = (p) => iso(p, P)
  const suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }
  const mezclar = (a, b, u) => a + (b - a) * u
  const girar = (a, b, u) => { const d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; return a + d * u }

  const vaca = (v) => vacaSvg(v, P)
  const cuello = (v, z = 27) => [v.x + 12.7 * Math.cos(v.a), v.y + 12.7 * Math.sin(v.a), z]
  // lado: -1 izquierda, 1 derecha, 0 las dos
  const sonido = (v, vol, lado, t) => {
    if (vol <= 0) return ''
    const o = []
    for (const l of lado === 0 ? [-1, 1] : [lado]) for (let i = 0; i < 3; i++) {
      const u = (t * 1.1 + i / 3) % 1, r = 8 + 20 * u * (0.45 + 0.55 * vol), cen = v.a + (l * Math.PI) / 2, pts = []
      for (let k = -4; k <= 4; k++) { const w = cen + (k / 4) * 0.8, c = cuello(v, 22); pts.push(at([c[0] + r * Math.cos(w), c[1] + r * Math.sin(w), 22])) }
      o.push(`<path class="sonido" style="opacity:${(Math.sin(Math.PI * u) * (0.3 + 0.7 * vol)).toFixed(2)}" d="M${pts.map((p) => p.map((x) => x.toFixed(1)).join(' ')).join('L')}"/>`)
    }
    return o.join('')
  }
  const radio = (c, u, r = 34) => { const [x, y] = at(c); return `<circle class="radio" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(4 + r * u).toFixed(1)}" style="opacity:${(Math.sin(Math.PI * Math.min(1, u)) * 0.9).toFixed(2)}"/>` }
  const borde = (v) => Math.min(v.x - V.x0, V.x1 - v.x, v.y - V.y0, V.y1 - v.y) * M
  const camino = (ks, t) => {
    if (t <= ks[0][0]) return ks[0].slice(1)
    for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, b] = [ks[i - 1], ks[i]], u = (t - a[0]) / (b[0] - a[0]); return [mezclar(a[1], b[1], u), mezclar(a[2], b[2], u), girar(a[3], b[3], suave(u))] }
    return ks.at(-1).slice(1)
  }
  const casa = { A: [10, 50, 0], B: [70, -20, 1.6], C: [-60, 20, 3.1] }

  let esc = 0, t = 0, anda = !reducido, visible = true, rid = 0, ult = 0

  function modelo() {
    const A = { x: casa.A[0], y: casa.A[1], a: casa.A[2] }, B = { x: casa.B[0], y: casa.B[1], a: casa.B[2] }, C = { x: casa.C[0], y: casa.C[1], a: casa.C[2] }
    let leer = '', aire = '', arriba = '', foco = null
    const poner = (v, p) => ([v.x, v.y, v.a] = p)
    if (esc === 2) {
      const t1 = (V.x1 - 30 - 92) / 1.6
      poner(A, camino([[0, 92, 50, 0], [t1, V.x1 - 30, 50, 0], [t1 + 5, V.x1 - 22, 50, 0], [t1 + 6.5, V.x1 - 22, 48, -1.6], [t1 + 8, V.x1 - 24, 40, -2.4], [17, V.x1 - 34, 30, -2.6]], t))
      const s = t - t1, son = s > 0 && s < 5.6, vol = Math.min(1, 0.1 + (0.9 * s) / 8)
      if (son) { aire = sonido(A, vol, 0, t); leer = `A ${borde(A).toFixed(0)} m del borde. Aviso al ${Math.round(vol * 100)} %` } else leer = s <= 0 ? `A ${borde(A).toFixed(0)} m del borde, adentro` : 'Giró. Silencio'
      foco = A
    } else if (esc === 3) {
      const y15 = V.y0 + 66, y0 = y15 + 7, t1 = 7 / 1.2, t2 = t1 + 8, yp = y15 - 8 * 1.2
      poner(B, camino([[0, 70, y0, -Math.PI / 2], [t1, 70, y15, -Math.PI / 2], [t2, 70, yp, -Math.PI / 2], [t2 + 0.6, 70, yp - 0.4, -Math.PI / 2], [t2 + 1.6, 71, yp + 1, 0.4], [t2 + 2.4, 72, yp + 5, 1.5], [24, 70, yp + 26, 1.6]], t))
      const s = t - t1
      if (s > 0 && s < 8) { const vol = 0.1 + (0.9 * s) / 8; aire = sonido(B, vol, 0, t); leer = `A ${borde(B).toFixed(0)} m del borde. Aviso al ${Math.round(vol * 100)} %` }
      else if (s >= 8 && s < 9) { const u = s - 8, [x, y] = at(cuello(B, 17)); B.col = 'rojo'; leer = 'Aviso completo y sigue: pulso (hoy bloqueado)'; arriba = `<circle class="pulso" cx="${x}" cy="${y}" r="${(3 + 12 * u).toFixed(1)}" style="opacity:${(1 - u).toFixed(2)}"/><circle class="pulso" cx="${x}" cy="${y}" r="4"/>` }
      else leer = s <= 0 ? `A ${borde(B).toFixed(0)} m del borde, adentro` : s < 18 ? 'Vuelve. Pausa en silencio' : ''
      foco = B
    } else if (esc === 4) {
      poner(C, camino([[0, V.x0 - 30, 60, -Math.PI / 2], [4, V.x0 - 30, 56, -Math.PI / 2], [6, V.x0 - 30, 50, -1.1], [8, V.x0 - 26, 46, -0.3], [9, V.x0 - 22, 45, 0], [18, V.x0 + 32, 44, 0]], t))
      const d = borde(C), dentro = d > 2, mira = Math.abs(C.a) < 0.79
      if (!dentro && !mira) { aire = sonido(C, 0.6, -1, t); leer = `${Math.abs(d).toFixed(0)} m afuera. Suena la izquierda` } else leer = dentro ? 'Adentro otra vez' : `${Math.abs(d).toFixed(0)} m afuera. Ya vuelve: silencio`
      foco = C
    } else if (esc === 5) {
      const u = t / 8
      ;[A, B, C].forEach((v, i) => { if (u > 0.25 + i * 0.2) v.col = 'apagado' })
      const n = [0.25, 0.45, 0.65].filter((x) => u > x).length
      leer = `${n} de 3 confirmaron`
      if (u < 0.2) aire = radio([...F3.antena], u / 0.2, 60)
    } else if (esc === 1) {
      ;[A, B, C].forEach((v, i) => { const s = t - 3.4 - i * 1.5; if (s > 0 && s < 0.9) aire += radio(cuello(v, 30), s / 0.9); if (s > 0.8 && s < 1.7) arriba += radio(F3.antena, (s - 0.8) / 0.9, 60); if (s > 1.4 && s < 2.3) aire += radio(cuello(v, 30), 1 - (s - 1.4) / 0.9, 22) })
      const n = [5.7, 7.2, 8.7].filter((x) => t > x).length
      leer = t < 3.2 ? 'Del celular a la estación' : `${n} de 3 collares confirmaron`
    } else leer = 'Dibujando el perímetro'
    return { vs: [A, B, C], leer, aire, arriba, foco }
  }

  const PEN = [[-9, -14], [9, -14], [9, 13], [-9, 13]]
  let ultimaLectura = ''
  function pintar() {
    const m = modelo(), tel = F3.tel
    e.vacas.innerHTML = m.vs.map((v) => ({ v, d: depthOf([v.x, v.y, 0], P) })).sort((a, b) => a.d - b.d).map(({ v }) => vaca(v)).join('')
    e.ondas.innerHTML = (m.foco ? `<path class="vaca-foco" d="${ring(m.foco.x, m.foco.y, 23, 2.2, P, 40)}"/>` : '') + m.aire
    e.arriba.innerHTML = m.arriba
    const u = esc === 0 ? suave(Math.max(0, (t - 0.6) / 4.6)) * 4 : 4, pts = []
    for (let i = 0; i <= Math.floor(u) && i < 4; i++) pts.push(PEN[i])
    if (u < 4) { const i = Math.floor(u), f = u - i, a = PEN[i], b = PEN[(i + 1) % 4]; pts.push([mezclar(a[0], b[0], f), mezclar(a[1], b[1], f)]) }
    const sc = pts.map(([x, y]) => at([tel[0] + x, tel[1] + y, 8.9]))
    e.dibujo.setAttribute('d', 'M' + sc.map((p) => p.map((x) => x.toFixed(1)).join(' ')).join('L') + (u >= 4 ? 'Z' : ''))
    const fin = sc.at(-1)
    e.dedo.innerHTML = esc === 0 && u < 4 ? `<circle class="dedo" cx="${fin[0].toFixed(1)}" cy="${fin[1].toFixed(1)}" r="5"/>` : ''
    if (esc === 1 && t < 3.2) {
      const c = F3.cable, v = suave(t / 3.2) * 2, i = Math.min(1, Math.floor(v)), f = v - i, p = at([0, 1, 2].map((j) => mezclar(c[i][j], c[i + 1][j], f)))
      e.dato.setAttribute('cx', p[0]); e.dato.setAttribute('cy', p[1]); e.dato.style.opacity = 1
    } else e.dato.style.opacity = 0
    const act = esc > 1 || (esc === 1 && t > 8.7)
    e.perimetro.classList.toggle('activo', act)
    e.aviso.classList.toggle('activo', act && esc < 5)
    if (m.leer !== ultimaLectura) { ultimaLectura = m.leer; alLeer(m.leer) }
  }

  function ir(i) {
    esc = (i + PASOS.length) % PASOS.length
    t = reducido ? PASOS[esc].s * 0.55 : 0
    alPaso(esc)
    pintar()
  }
  function paso(now) {
    rid = 0
    const dt = ult ? Math.min(0.05, (now - ult) / 1000) : 0.016
    ult = now
    if (anda) { t += dt; if (t > PASOS[esc].s) ir(esc + 1); pintar() }
    if (visible && anda) rid = requestAnimationFrame(paso)
    else ult = 0
  }
  const correr = () => { if (!rid && visible && anda) rid = requestAnimationFrame(paso) }

  ir(0)
  correr()

  return {
    pasos: PASOS,
    ir: (i) => { ir(i); correr() },
    pausar: (v) => { anda = !v && !reducido; correr() },
    visible: (v) => { visible = v; correr() },
    destruir: () => { cancelAnimationFrame(rid); visible = false; raiz.remove() },
  }
}
