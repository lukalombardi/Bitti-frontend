// La estación BITTI, dibujada con el mismo motor isométrico del collar.
import '../iso.css'
// Datos del manual de la estación: mástil de 12 m, 8 canales de radio,
// 4G, disco con 30 días de datos, panel de 100 W y batería para 3 días sin sol.
import { iso, depthOf, cylinder, slabOf, solidSvg, lineSvg, onTop, pathOf } from '../collar/motor.js'
import { vacaSvg } from '../collar/vaca.js'

const P = { origin: [380, 350], scale: 1.42, azimuth: 45, elevation: 32 }
const at = (p) => iso(p, P)
const f1 = (n) => n.toFixed(1)
const suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }
const mezclar = (a, b, u) => a + (b - a) * u
const entre = (a, b, u) => a.map((v, i) => mezclar(v, b[i], u))

export const PASOS = [
  { t: 'Escucha todo el campo', x: 'Desde arriba de un mástil de 12 m oye a estacas y collares, hasta 8 canales a la vez. En los lotes no hace falta señal.', s: 10 },
  { t: 'Lo guarda y lo sube', x: 'Cada mensaje queda guardado en su disco y sale a internet por 4G. En segundos lo ves en el celular.', s: 10 },
  { t: 'Se corta internet: no pierde nada', x: 'La radio sigue escuchando y los mensajes esperan en el disco hasta 30 días. Cuando vuelve la señal, salen del más viejo al más nuevo.', s: 13 },
  { t: 'Funciona sola', x: 'Panel solar de 100 W y batería para unos 3 días sin sol. No necesita enchufe.', s: 12 },
]

// Equipos en el campo
const ESTACAS = [[-118, -62], [-58, 88], [112, -92]]
const VACAS = [{ x: 92, y: 64, a: 2.5 }, { x: 128, y: 18, a: 3.5 }]
const cuello = (v, z = 30) => [v.x + 12.7 * Math.cos(v.a), v.y + 12.7 * Math.sin(v.a), z]
const FUENTES = [...ESTACAS.map(([x, y]) => [x, y, 40]), ...VACAS.map((v) => cuello(v))]
const PUNTA = [0, 0, 204]
const GABINETE = [13, 12, 54]
const NUBE = [800, 70]
const CELU = [812, 232]

function base() {
  const piezas = []
  const poner = (centro, svg) => piezas.push({ d: depthOf(centro, P), svg })
  // Suelo y lotes
  const suelo = solidSvg(slabOf({ x: -170, y: -132, w: 340, d: 264, r: 14 }, -8, 8, P), { tone: 'mid', halo: true, className: 'suelo' })
  const lotes = [
    { x: -160, y: -122, w: 120, d: 110 }, { x: -160, y: -2, w: 120, d: 124 }, { x: 60, y: -122, w: 100, d: 92 },
  ].map((l) => lineSvg(onTop([[l.x, l.y], [l.x + l.w, l.y], [l.x + l.w, l.y + l.d], [l.x, l.y + l.d]], 0.2, P, true), { tone: 'faint', dashed: true })).join('')
  // Surcos suaves en el primer lote
  let surcos = ''
  for (let i = 1; i < 6; i++) surcos += lineSvg(onTop([[-160 + i * 20, -118], [-160 + i * 20, -16]], 0.2, P), { tone: 'faint' })
  // Potrero
  const potrero = lineSvg(onTop([[60, -10], [160, -10], [160, 120], [60, 120]], 0.2, P, true), { tone: 'mid', dotted: true })

  // Estacas
  ESTACAS.forEach(([x, y]) => {
    poner([x, y, 10], solidSvg(cylinder(x, y, 1.4, 0, 26, P, 12), { tone: 'hi' }))
    poner([x + 0.1, y + 0.1, 16], solidSvg(slabOf({ x: x - 5, y: y - 4, w: 10, d: 8, r: 1.5 }, 12, 9, P), { tone: 'hi', className: 'cabezal' }))
    poner([x, y, 34], solidSvg(cylinder(x, y, 0.6, 26, 14, P, 8), { tone: 'hi', className: 'antenita' }))
  })
  // Vacas con collar
  VACAS.forEach((v) => poner([v.x, v.y, 10], vacaSvg(v, P)))
  // Estación: mástil, antena, gabinete y panel
  poner([0, 0, 20], solidSvg(cylinder(0, 0, 2.6, 0, 170, P, 16), { tone: 'hi' }))
  poner([0, 0, 188], solidSvg(cylinder(0, 0, 1.1, 170, 34, P, 10), { tone: 'hi', className: 'antena' }))
  poner([13, 12, 40], solidSvg(slabOf({ x: 3, y: 2, w: 20, d: 20, r: 2 }, 24, 30, P), { tone: 'hi', lit: true, className: 'gabinete' }))
  const panel = [[2, -22, 112], [2, 22, 112], [26, 22, 92], [26, -22, 92]]
  let rejilla = ''
  for (let i = 1; i < 4; i++) rejilla += pathOf([at(entre(panel[0], panel[1], i / 4)), at(entre(panel[3], panel[2], i / 4))])
  rejilla += pathOf([at(entre(panel[0], panel[3], 0.5)), at(entre(panel[1], panel[2], 0.5))])
  poner([14, 0, 120], `<g class="panel"><path class="panel-cara" d="${pathOf(panel.map(at), true)}"/><path class="panel-rejilla" d="${rejilla}"/></g>`)

  piezas.sort((a, b) => a.d - b.d)
  return suelo + lotes + surcos + potrero + piezas.map((p) => p.svg).join('')
}

function nube() {
  const [x, y] = NUBE
  return `<g class="nube" transform="translate(${x} ${y})"><path d="M-34 14a16 16 0 0 1 2-31.6A22 22 0 0 1 10-24a18 18 0 0 1 24 14a14 14 0 0 1 0 24Z"/><text y="40" text-anchor="middle">Nube BITTI</text></g>`
}
function celular() {
  const [x, y] = CELU
  return `<g class="celu" transform="translate(${x} ${y})"><rect x="-34" y="0" width="68" height="120" rx="12"/><rect class="celu-pantalla" x="-28" y="12" width="56" height="94" rx="5"/><text class="celu-titulo" x="0" y="34" text-anchor="middle">Lote 3</text><text class="celu-valor" data-e="valor" x="0" y="62" text-anchor="middle">31 %</text><text class="celu-pie" data-e="pie" x="0" y="82" text-anchor="middle">humedad</text></g>`
}

export function montarEstacion(contenedor, { reducido = false, alPaso = () => {}, alLeer = () => {} } = {}) {
  const gab = at(GABINETE)
  const tope = at([13, 12, 56])
  const enlace = `M${f1(tope[0])} ${f1(tope[1])}C${f1(tope[0] + 90)} ${f1(tope[1] - 160)} ${NUBE[0] - 160} ${NUBE[1] + 20} ${NUBE[0] - 40} ${NUBE[1] + 4}`
  const html = `<div class="iso estacion-iso"><svg xmlns="http://www.w3.org/2000/svg" class="iso-svg" viewBox="0 0 900 560" role="img" aria-label="Maqueta de un campo con la estación BITTI en el centro: mástil con antena, panel solar y gabinete. Alrededor, tres estacas y dos vacas con collar. Arriba a la derecha, la nube y un celular.">
    <rect class="cielo-noche" x="-40" y="-40" width="980" height="640" data-e="noche"/>
    <g data-e="sol"></g>
    ${base()}
    <path class="enlace" data-e="enlace" d="${enlace}"/>
    <path class="enlace-celu" d="M${NUBE[0] + 4} ${NUBE[1] + 46}L${CELU[0]} ${CELU[1] - 4}"/>
    <g data-e="corte"></g>
    ${nube()}
    ${celular()}
    <g data-e="bateria" transform="translate(${f1(gab[0] - 58)} ${f1(gab[1] - 30)})"><rect class="bat-caja" x="0" y="0" width="16" height="30" rx="3"/><rect class="bat-polo" x="5" y="-3" width="6" height="3" rx="1"/><rect class="bat-carga" data-e="carga" x="2.5" y="2.5" width="11" height="25" rx="1.5"/></g>
    <g data-e="cola"></g>
    <g data-e="aire"></g>
    <g data-e="arriba"></g>
  </svg></div>`
  contenedor.insertAdjacentHTML('beforeend', html)
  const raiz = contenedor.lastElementChild
  const svg = raiz.querySelector('svg')
  const e = Object.fromEntries([...svg.querySelectorAll('[data-e]')].map((x) => [x.dataset.e, x]))
  const ruta = e.enlace
  const largoRuta = ruta.getTotalLength()
  const enRuta = (u) => { const p = ruta.getPointAtLength(largoRuta * u); return [p.x, p.y] }

  const radio = (c, u, r = 30) => { const [x, y] = Array.isArray(c[0]) ? c : at(c); return `<circle class="radio" cx="${f1(x)}" cy="${f1(y)}" r="${f1(4 + r * u)}" style="opacity:${(Math.sin(Math.PI * Math.min(1, u)) * 0.9).toFixed(2)}"/>` }
  const punto = ([x, y], clase = 'paquete') => `<circle class="${clase}" cx="${f1(x)}" cy="${f1(y)}" r="4.5"/>`

  // Un mensaje desde una fuente: ripple, viaje a la antena, aro en la antena
  function mensaje(i, s, o) {
    const f = FUENTES[i % FUENTES.length]
    if (s > 0 && s < 0.6) o.aire += radio(f, s / 0.6, 18)
    if (s > 0.35 && s < 1.3) o.arriba += punto(at(entre(f, PUNTA, suave((s - 0.35) / 0.95))))
    if (s > 1.25 && s < 1.9) o.aire += radio(PUNTA, (s - 1.25) / 0.65, 34)
  }
  // Baja por el mástil al gabinete
  function bajar(s, o) { if (s > 1.3 && s < 2) o.arriba += punto(at(entre(PUNTA, GABINETE, suave((s - 1.3) / 0.7)))) }
  function subir(s, o, desde = 2.3) {
    if (s > desde && s < desde + 1) o.arriba += punto(enRuta(suave(s - desde)))
    if (s > desde + 1 && s < desde + 1.6) o.arriba += punto(entre([NUBE[0] + 4, NUBE[1] + 46], [CELU[0], CELU[1] - 4], suave((s - desde - 1) / 0.6)))
  }

  let esc = 0, t = 0, anda = !reducido, visible = true, rid = 0, ult = 0, ultimaLectura = ''
  const valores = ['31 %', '27 %', '24 %', '29 %']

  function pintar() {
    const o = { aire: '', arriba: '', cola: 0, leer: '', corte: false, noche: 0, bateria: 0.86, gabOn: false, valor: null, sol: null }
    if (esc === 0) {
      let n = 0
      for (let k = 0; k < 7; k++) { const s = t - 0.4 - k * 1.3; mensaje(k, s, o); if (s > 1.3) n++ }
      o.leer = n ? `Recibió ${n} ${n === 1 ? 'mensaje' : 'mensajes'}` : 'Escuchando'
    } else if (esc === 1) {
      ;[[1, 0.4], [3, 5.2]].forEach(([i, t0], k) => {
        const s = t - t0
        mensaje(i, s, o); bajar(s, o)
        if (s > 2 && s < 2.4) o.gabOn = true
        subir(s, o, 2.4)
        if (s > 4) o.valor = valores[k + 1]
      })
      const s = t - 0.4
      o.leer = s < 1.3 ? 'Llega un mensaje' : s < 2.4 ? 'Lo guarda en el disco' : s < 3.4 ? 'Lo sube por 4G' : t < 5.2 ? 'Ya está en tu celular' : t < 9.2 ? 'Otro mensaje, mismo camino' : 'Ya está en tu celular'
    } else if (esc === 2) {
      const VUELVE = 7.6
      o.corte = t < VUELVE
      let guardados = 0
      for (let k = 0; k < 6; k++) {
        const s = t - 0.3 - k * 1.1
        mensaje(k + 1, s, o); bajar(s, o)
        if (s > 2) guardados++
      }
      let enviados = 0
      if (t > VUELVE) {
        for (let k = 0; k < guardados; k++) {
          const s = t - VUELVE - 0.2 - k * 0.55
          if (s > 0 && s < 1) o.arriba += punto(enRuta(suave(s)))
          if (s >= 1) enviados++
        }
        if (enviados === guardados && guardados) o.valor = valores[3]
      }
      o.cola = guardados - enviados
      o.leer = o.corte ? `Sin internet. ${guardados} ${guardados === 1 ? 'mensaje guardado' : 'mensajes guardados'}` : enviados < guardados ? `Volvió la señal. Enviados ${enviados} de ${guardados}` : 'Todo enviado, sin perder ninguno'
    } else {
      const DIA = 6
      const dia = t < DIA
      const u = dia ? t / DIA : (t - DIA) / (12 - DIA)
      o.noche = dia ? (u > 0.85 ? (u - 0.85) / 0.15 : 0) : u < 0.85 ? 1 : 1 - (u - 0.85) / 0.15
      o.bateria = dia ? Math.min(1, 0.62 + 0.42 * suave(u)) : 1 - 0.1 * u
      if (dia) { const a = Math.PI * (1 - u); o.sol = [150 + 120 * Math.cos(a), 150 - 100 * Math.sin(a)] }
      for (let k = 0; k < 4; k++) { const s = t - 1 - k * 3; mensaje(k * 2, s, o); bajar(s, o) }
      o.leer = dia ? `De día el panel carga la batería: ${Math.round(o.bateria * 100)} %` : `De noche sigue con la batería: ${Math.round(o.bateria * 100)} %`
      o.panelOn = dia && u > 0.08 && u < 0.92
    }

    e.aire.innerHTML = o.aire
    e.arriba.innerHTML = o.arriba
    ruta.classList.toggle('cortado', o.corte)
    const medio = enRuta(0.5)
    e.corte.innerHTML = o.corte ? `<g class="corte-x" transform="translate(${f1(medio[0])} ${f1(medio[1])})"><circle r="11"/><path d="M-4.5 -4.5L4.5 4.5M4.5 -4.5L-4.5 4.5"/></g>` : ''
    let cola = ''
    for (let k = 0; k < o.cola; k++) cola += `<rect class="encolado" x="${f1(gab[0] + 26 + (k % 3) * 9)}" y="${f1(gab[1] - 30 - Math.floor(k / 3) * 9)}" width="7" height="7" rx="1.5"/>`
    e.cola.innerHTML = cola
    e.noche.style.opacity = (o.noche * 0.55).toFixed(2)
    e.sol.innerHTML = o.sol ? `<circle class="sol" cx="${f1(o.sol[0])}" cy="${f1(o.sol[1])}" r="13"/>` : ''
    svg.classList.toggle('panel-carga', !!o.panelOn)
    svg.classList.toggle('gabinete-on', o.gabOn)
    const h = 25 * o.bateria
    e.carga.setAttribute('height', f1(h))
    e.carga.setAttribute('y', f1(2.5 + 25 - h))
    e.bateria.classList.toggle('activa', esc === 3)
    e.valor.textContent = o.valor ?? valores[0]
    if (o.leer !== ultimaLectura) { ultimaLectura = o.leer; alLeer(o.leer) }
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
