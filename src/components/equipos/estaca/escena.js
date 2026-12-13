// La estaca en 3D. Geometría y recorrido tomados de la animación original
// (estaca.html): mismas piezas, mismos despieces y mismo camino del dato.
// Unidades en milímetros, eje z hacia arriba.
import * as THREE from 'three'
import META from './piezas.json'
import urlPiezas from './piezas.bin?url'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const PLATOS = [1, 2, 3, 4, 5].map((i) => 'plato_' + i)

const CABEZAL = ['tapa', 'junta', 'cuerpo', 'soporte', 'placa', 'pila', 'm8', 'sma', 'venteo', 'prensa', 'protector_tapa', ...PLATOS, 'sht40', 'abrazadera']
const PARTE_SUELO = ['tapa_ras', 'zocalo', 'sonda', 'sonda_pcb', 'electrodos', 'cano', 'cable_sonda', 'funda', 'collarin', 'base_mastil', 'clavos']

// Cuánto se separa cada pieza en el despiece
const DESPIECE = {
  tapa: [0, 0, 215], junta: [0, 0, 175], soporte: [0, 60, 150], placa: [0, -55, 150], pila: [0, 110, 150],
  m8: [-22, -14, -62], prensa: [22, -14, -62], venteo: [22, 14, -62], sma: [-22, 14, -62],
  protector_tapa: [0, -90, 20], sht40: [0, -90, -118], abrazadera: [0, 80, 0], tapa_ras: [0, 0, 60],
  sonda: [0, 0, -110], sonda_pcb: [0, -70, -110], electrodos: [0, -130, -110], antena: [0, -40, 60],
  soporte_antena: [0, 0, 60], collarin: [0, 0, 60], base_mastil: [0, 0, -10], clavos: [0, 0, -120],
  cano: [0, 0, -40], funda: [0, 70, 20],
}
PLATOS.forEach((id, i) => (DESPIECE[id] = [0, -90, -8 - i * 14]))

const ESTACION = V(2600, 900, 2250)
const SALIDA_ANTENA = V(0, -19, 1640)
const EN_PLACA = V(0, -55, 570)
const CAMINOS = [
  new THREE.CatmullRomCurve3([V(16, -500, -600), V(16, -500, -300), V(16, -500, -20)]),
  new THREE.CatmullRomCurve3([V(8, -500, -12), V(20, -470, -17), V(20, -425, -22), V(12, -330, -100), V(4, -140, -100), V(0, -60, -90), V(0, -42, -20), V(0, -42, 40), V(0, -13, 130), V(0, -13, 340), V(-14, -50, 430), V(-14, -50, 480), EN_PLACA], false, 'centripetal'),
  new THREE.CatmullRomCurve3([EN_PLACA, V(-14, -31, 470), V(-26, 4, 560), V(-7, -2, 700), V(-7, -2, 1300), V(0, -19, 1470), SALIDA_ANTENA], false, 'centripetal'),
  new THREE.QuadraticBezierCurve3(SALIDA_ANTENA, V(1300, 400, 2900), V(2600, 900, 2400)),
]

// Rótulos: una pieza (por id) o un punto suelto
const R = (n, x, y, z) => ({ n, p: V(x, y, z) })

export const PASOS = [
  {
    t: 'La estaca en el lote',
    x: 'La sonda queda enterrada a 50 cm del mástil. El cabezal va a 48 cm de altura y la antena a 1,5 m.',
    foco: V(0, -230, 430), dist: 4500, az: -17, el: 9,
    rot: [R('Antena', 0, -19, 1600), R('Cabezal', 30, -43, 545), R('Sonda de 70 cm', 14, -500, -430)],
  },
  {
    t: 'Bajo tierra',
    x: 'Tres sensores miden la humedad a 10, 30 y 60 cm. Para sembrar se retira lo que sobresale; la sonda queda al ras.',
    foco: V(0, -250, -300), dist: 2200, az: -14, el: 10, brillo: ['electrodos'],
    rot: [R('10 cm: cuándo regar', 14, -500, -100), R('30 cm: reserva de agua', 14, -500, -300), R('60 cm: agua que se pierde', 14, -500, -600)],
  },
  {
    t: 'El cabezal',
    x: 'Caja estanca con la placa, la radio y la pila. El protector blanco le da sombra al sensor de aire.',
    foco: V(0, -40, 520), dist: 800, az: -22, el: 6,
    rot: [R('Tapa', 0, -40, 596), R('Protector solar', 30, -117, 490), R('Mástil de fibra', 5, 0, 440)],
  },
  {
    t: 'Pieza por pieza',
    x: 'El cabezal separado: tapa, junta, placa, pila, conectores y protector. Casi todo se imprime en 3D.',
    despiece: CABEZAL, todo: true, az: -35, el: 14,
    rot: ['tapa', 'placa', 'pila', 'protector_tapa'],
  },
  {
    t: '1. El suelo',
    x: 'El agua cambia cómo conduce el suelo. Cada sensor lo siente a su profundidad.',
    c: 0, foco: V(0, -420, -330), dist: 1700, az: -20, el: 8, brillo: ['electrodos'],
    rot: [R('10 cm', 14, -500, -100), R('30 cm', 14, -500, -300), R('60 cm', 14, -500, -600)],
  },
  {
    t: '2. La sonda',
    x: 'La placa la enciende unos 100 ms. La lectura sube por el cable hasta el cabezal.',
    c: 1, foco: V(0, -240, 190), dist: 2100, az: -20, el: 12, fantasma: true,
    rot: [R('Cable con funda', 3, -13, 250), 'placa'],
  },
  {
    t: '3. La placa',
    x: 'Junta humedad, temperatura y batería en un mensaje de 15 bytes. Después duerme 30 minutos.',
    c: 2, foco: V(0, -40, 1040), dist: 3100, az: -50, el: 10, fantasma: true, brillo: ['placa'],
    rot: ['placa', 'antena'],
  },
  {
    t: '4. Hasta la estación',
    x: 'Viaja por radio LoRaWAN, a 915 MHz, hasta la estación del campo. Distancia y estación fuera de escala.',
    c: 3, foco: V(1250, 500, 1250), dist: 8200, az: -75, el: 9, estacion: true, onda: true,
    rot: ['antena', R('Estación', 2600, 900, 2250)],
  },
]

const DURACION = 8000
const NOMBRE_CORTO = { pila: 'Pila', protector_tapa: 'Protector solar', antena: 'Antena', placa: 'Placa', tapa: 'Tapa' }

export async function montarEstaca(contenedor, { reducido = false, alPaso = () => {} } = {}) {
  const resp = await fetch(urlPiezas)
  const buf = await resp.arrayBuffer()
  const dv = new DataView(buf)
  const nPos = dv.getUint32(0, true)
  const pos = new Int16Array(buf, 8, nPos / 2)
  const idx = new Uint16Array(buf, 8 + nPos, dv.getUint32(4, true) / 2)

  const canvas = document.createElement('canvas')
  canvas.className = 'anim-canvas'
  contenedor.append(canvas)
  const capaRotulos = document.createElement('div')
  capaRotulos.className = 'anim-rotulos'
  contenedor.append(capaRotulos)

  const renderer = new THREE.WebGLRenderer({ antialias: true, canvas, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  const escena = new THREE.Scene()
  const camara = new THREE.PerspectiveCamera(32, 1, 5, 60000)
  camara.up.set(0, 0, 1)

  escena.add(new THREE.HemisphereLight(0xffffff, 0x9a8a70, 1.9))
  const sol = new THREE.DirectionalLight(0xfff2dc, 2.2)
  sol.position.set(-600, -900, 1400)
  escena.add(sol)

  // Piezas
  const piezas = {}
  let oP = 0, oI = 0
  const colorBorde = new THREE.Color('#0b1d33')
  for (const m of META) {
    const g = new THREE.BufferGeometry()
    const f = new Float32Array(m.nv * 3)
    for (let i = 0; i < f.length; i++) f[i] = pos[oP + i] / 10
    g.setAttribute('position', new THREE.BufferAttribute(f, 3))
    g.setIndex(Array.from(idx.subarray(oI, oI + m.ni)))
    oP += m.nv * 3
    oI += m.ni
    const plano = g.toNonIndexed()
    plano.computeVertexNormals()
    plano.computeBoundingBox()
    const malla = new THREE.Mesh(plano, new THREE.MeshStandardMaterial({ color: m.color, roughness: 0.75, transparent: true }))
    const bordes = new THREE.LineSegments(new THREE.EdgesGeometry(plano, 28), new THREE.LineBasicMaterial({ color: colorBorde, transparent: true }))
    malla.add(bordes)
    escena.add(malla)
    g.dispose()
    // Punto de anclaje del rótulo: el vértice más cercano al centro de la pieza
    const centro = plano.boundingBox.getCenter(new THREE.Vector3())
    const anc = centro.clone()
    if (m.id !== 'mastil') {
      let mejor = Infinity
      for (let i = 0; i < f.length; i += 3) {
        const d = (f[i] - centro.x) ** 2 + (f[i + 1] - centro.y) ** 2 + (f[i + 2] - centro.z) ** 2
        if (d < mejor) { mejor = d; anc.set(f[i], f[i + 1], f[i + 2]) }
      }
    }
    piezas[m.id] = { ...m, malla, bordes, o: 1, oq: 1, d: new THREE.Vector3(), dq: new THREE.Vector3(), anc, br: false }
  }

  // Suelo en corte
  const mat = (c, op = 1) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, transparent: op < 1, opacity: op })
  const suelo = new THREE.Group()
  for (const [a, b, c] of [[0, -250, '#6b4a2f'], [-250, -520, '#7d5a3b'], [-520, -850, '#957049']]) {
    const caja = new THREE.Mesh(new THREE.BoxGeometry(500, 1000, a - b), mat(c))
    caja.position.set(-282, -260, (a + b) / 2 - 0.2)
    suelo.add(caja)
  }
  const pasto = new THREE.Mesh(new THREE.BoxGeometry(500, 1000, 4), mat('#7f9a4a'))
  pasto.position.set(-282, -260, -2.15)
  suelo.add(pasto)
  escena.add(suelo)

  // Estación (fuera de escala)
  const estacion = new THREE.Group()
  const cil = (r, h, x, y, z, m) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), m)
    c.rotation.x = Math.PI / 2
    c.position.set(x, y, z)
    estacion.add(c)
  }
  cil(12, 2200, 2600, 900, 1100, mat('#6d747a'))
  cil(8, 300, 2600, 900, 2300, mat('#e8e8e8'))
  const gabinete = new THREE.Mesh(new THREE.BoxGeometry(180, 120, 260), mat('#e6e9e4'))
  gabinete.position.set(2600, 820, 700)
  estacion.add(gabinete)
  const campo = new THREE.Mesh(new THREE.PlaneGeometry(6000, 3000), mat('#8aa356'))
  campo.position.set(2100, 1532, -2)
  estacion.add(campo)
  escena.add(estacion)

  // El dato: una bolita naranja con estela
  const NARANJA = '#e8833a'
  const dato = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: NARANJA, depthTest: false, transparent: true }))
  dato.renderOrder = 9
  escena.add(dato)
  const estela = Array.from({ length: 14 }, (_, i) => {
    const e = dato.clone()
    e.material = dato.material.clone()
    e.material.opacity = 0.5 * (1 - i / 14)
    e.renderOrder = 8
    escena.add(e)
    return e
  })
  const ondas = [0, 1, 2].map(() => {
    const o = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 60), new THREE.MeshBasicMaterial({ color: NARANJA, transparent: true }))
    o.position.copy(SALIDA_ANTENA)
    escena.add(o)
    return o
  })

  // Cámara con amortiguación
  const foco = V(0, -230, 430), focoQ = foco.clone()
  let dist = 4500, distQ = 4500, az = -17, azQ = -17, el = 9, elQ = 9
  let ancho = 1, alto = 1
  function ubicar(cam, f, d, a, e) {
    const asp = ancho / alto
    d *= asp < 1.4 ? Math.min(2, 1.4 / asp) * 0.74 : 0.86
    a *= Math.PI / 180
    e *= Math.PI / 180
    cam.position.set(f.x + d * Math.cos(e) * Math.cos(a), f.y + d * Math.cos(e) * Math.sin(a), f.z + d * Math.sin(e))
    cam.lookAt(f)
    cam.updateMatrixWorld()
  }

  // Rótulos en HTML, proyectados en cada cuadro
  let rotulos = []
  function armarRotulos(paso) {
    capaRotulos.textContent = ''
    rotulos = paso.rot.map((r) => {
      const pz = typeof r === 'string' ? piezas[r] : null
      const div = document.createElement('div')
      div.className = 'anim-rotulo'
      div.textContent = pz ? NOMBRE_CORTO[pz.id] ?? pz.nombre : r.n
      capaRotulos.append(div)
      return { div, pz, p: pz ? null : r.p }
    })
  }
  const tmp = new THREE.Vector3()
  function moverRotulos() {
    for (const r of rotulos) {
      if (r.pz) tmp.copy(r.pz.anc).add(r.pz.d)
      else tmp.copy(r.p)
      tmp.project(camara)
      const x = ((tmp.x + 1) / 2) * ancho, y = ((1 - tmp.y) / 2) * alto
      const fuera = tmp.z > 1 || x < 0 || x > ancho || y < 0 || y > alto
      const izq = x > ancho * 0.62
      r.div.style.opacity = fuera ? 0 : 1
      r.div.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(${izq ? '-100%' : '0'}, -50%)`
      r.div.classList.toggle('izq', izq)
    }
  }

  // Reloj propio: ni una pausa ni salir de pantalla adelantan la demostración.
  let actual = 0, inicioPaso = 0, tiempo = 0, anda = !reducido
  let rid = 0, ult = 0, visible = true, destruido = false
  function ir(i) {
    actual = (i + PASOS.length) % PASOS.length
    const p = PASOS[actual]
    inicioPaso = tiempo
    const desp = !!p.despiece
    for (const id in piezas) {
      const a = piezas[id]
      a.dq.set(...((desp && DESPIECE[id]) || [0, 0, 0]))
      a.oq = 1
      if (desp && ['cable_sht', 'coaxil', 'tornillos'].includes(id)) a.oq = 0
      if (desp && !p.despiece.includes(id) && a.oq) a.oq = 0
      if (p.fantasma && ['cuerpo', 'tapa', 'soporte'].includes(id)) a.oq = 0.15
      a.br = (p.brillo || []).includes(id)
    }
    suelo.visible = !desp && !p.estacion
    estacion.visible = !!p.estacion
    if (desp) {
      const caja = new THREE.Box3()
      p.despiece.forEach((id) => caja.union(piezas[id].malla.geometry.boundingBox.clone().translate(V(...(DESPIECE[id] || [0, 0, 0])))))
      caja.getCenter(focoQ)
      distQ = caja.getSize(V(0, 0, 0)).length() * 1.95
      azQ = p.az
      elQ = p.el
    } else {
      focoQ.copy(p.foco)
      distQ = p.dist
      azQ = p.az
      elQ = p.el
    }
    if (!anda) {
      foco.copy(focoQ); dist = distQ; az = azQ; el = elQ
      for (const id in piezas) { piezas[id].d.copy(piezas[id].dq); piezas[id].o = piezas[id].oq }
    }
    armarRotulos(p)
    alPaso(actual)
  }

  function medir() {
    const r = contenedor.getBoundingClientRect()
    ancho = Math.max(1, r.width)
    alto = Math.max(1, r.height)
    renderer.setSize(ancho, alto, false)
    camara.aspect = ancho / alto
    camara.updateProjectionMatrix()
    pedirCuadro()
  }
  const ro = new ResizeObserver(medir)
  ro.observe(contenedor)
  medir()

  function pedirCuadro() {
    if (destruido || !visible || rid) return
    ult = performance.now()
    rid = requestAnimationFrame(cuadro)
  }

  function cuadro(ahora) {
    rid = 0
    if (destruido || !visible) return
    const dt = anda ? Math.min(0.05, (ahora - ult) / 1000) : 0
    ult = ahora
    tiempo += dt * 1000
    const e = reducido ? 1 : 1 - Math.exp(-dt * 3.2)
    const p = PASOS[actual]
    foco.lerp(focoQ, e)
    dist += (distQ - dist) * e
    az += (azQ - az) * e
    el += (elQ - el) * e
    ubicar(camara, foco, dist, az, el)
    for (const id in piezas) {
      const a = piezas[id]
      a.d.lerp(a.dq, e)
      a.o += (a.oq - a.o) * e
      a.malla.position.copy(a.d)
      a.malla.material.opacity = a.o
      a.bordes.material.opacity = 0.5 * a.o * a.o
      a.malla.visible = a.o > 0.02
      a.malla.material.depthWrite = a.o > 0.9
      a.malla.material.emissive.set(a.br ? NARANJA : '#000')
      a.malla.material.emissiveIntensity = a.br ? (reducido ? 0.25 : 0.22 + 0.13 * Math.sin(tiempo / 350)) : 0
    }
    const enDato = p.c !== undefined
    const s = reducido ? 0.6 : (Math.max(0, tiempo - inicioPaso) / 3200) % 1
    const tam = dist * 0.0055
    dato.visible = enDato
    estela.forEach((x) => (x.visible = enDato && !reducido))
    if (enDato) {
      const c = CAMINOS[p.c]
      dato.position.copy(c.getPointAt(s))
      dato.scale.setScalar(tam)
      estela.forEach((x, i) => {
        x.position.copy(c.getPointAt(Math.max(0, s - 0.012 * (i + 1))))
        x.scale.setScalar(tam * (1 - i / 15))
      })
    }
    ondas.forEach((o, i) => {
      o.visible = !!p.onda
      const u = reducido ? 0.4 + i * 0.2 : (tiempo / 1800 + i / 3) % 1
      o.scale.setScalar(60 + 420 * u)
      o.material.opacity = 1 - u
      o.quaternion.copy(camara.quaternion)
    })
    moverRotulos()
    renderer.render(escena, camara)
    if (anda && tiempo - inicioPaso > DURACION) ir(actual + 1)
    if (visible && anda) rid = requestAnimationFrame(cuadro)
  }

  ir(0)
  pedirCuadro()

  return {
    pasos: PASOS,
    ir: (i) => { ir(i); pedirCuadro() },
    pausar: (v) => {
      anda = !v && !reducido
      if (anda) pedirCuadro()
      else { cancelAnimationFrame(rid); rid = 0 }
    },
    visible: (v) => {
      visible = v
      if (v) pedirCuadro()
      else { cancelAnimationFrame(rid); rid = 0 }
    },
    destruir: () => {
      cancelAnimationFrame(rid)
      destruido = true
      visible = false
      ro.disconnect()
      escena.traverse((o) => {
        o.geometry?.dispose()
        if (o.material) [].concat(o.material).forEach((m) => m.dispose())
      })
      renderer.dispose()
      canvas.remove()
      capaRotulos.remove()
    },
  }
}
