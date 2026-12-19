import { useFrame } from '@react-three/fiber'
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Barn, Box, Pond, Tree } from '../hero3d/LandscapeScene.jsx'

// El campo en 3D que aparece sobre la provincia, con el mismo lenguaje que la maqueta de la portada:
// tierra en capas, lotes con surcos, árboles, galpón, estacas, potrero con ganado y la estación.
// Al abrirse se arma por partes (la tierra sube, caen los lotes, crecen los cultivos, se clavan las
// estacas) y después queda vivo: señales por radio, ganado pastando y las alertas latiendo.

const C = {
  lima: '#d2f38b',
  limaFuerte: '#CCF46D',
  alerta: '#E8833A',
  camino: '#c3b991',
  poste: '#ddd9b6',
  alambre: '#bec3a3',
  pastura: '#5f8a4a',
  vaca: '#ecebd9',
}

// Suelo y cultivo de cada lote sano (se alternan para que el campo no sea un solo verde)
const CULTIVOS = [
  { suelo: '#72974a', planta: '#a4c867' },
  { suelo: '#537940', planta: '#88b757' },
  { suelo: '#aaa35e', planta: '#d2c574' },
  { suelo: '#638a4c', planta: '#9cc461' },
]
const SECO = { suelo: '#b39a66', planta: '#cdb878' }

// Medidas de la maqueta (en las mismas unidades que la portada) y su escala sobre el mapa
const ANCHO = 6.8
const FONDO = 5.2
const ZONA = { x0: -2.95, x1: 1.45, z0: -1.75, z1: 2.2 } // donde van los lotes
const ESCALA = 0.5
const SUELO_Y = 0.115 // superficie de los lotes
const TORRE = new THREE.Vector3(2.9, 2.03, 0.95) // punta de la estación

// Cada campo tiene su carácter
const EXTRAS = {
  esperanza: { tajamar: false, rollos: true, monte: false },
  molino: { tajamar: true, rollos: false, monte: false },
  rita: { tajamar: true, rollos: false, monte: true },
}

const Reloj = createContext(null)

const limitar = (k) => Math.min(1, Math.max(0, k))
const suave = (k) => 1 - Math.pow(1 - k, 3)
const rebote = (k) => {
  const c = 1.70158
  return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2)
}

const azar = (semilla) => {
  let s = semilla
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

export default function Diorama({ campo, abierto, reducido, movil, posicion }) {
  const grupo = useRef(null)
  const escala = useRef(0)
  const reloj = useRef(0)
  const vivo = useRef(false)
  const luz = useRef(null)
  const objetivoLuz = useMemo(() => new THREE.Object3D(), [])
  const ctx = useMemo(() => ({ reloj, vivo, reducido }), [reducido])
  const extras = EXTRAS[campo.id] ?? EXTRAS.esperanza

  // Lotes del 2D, ubicados en la zona de lotes de la maqueta
  const { lotes, potrero, estacas } = useMemo(() => {
    const W = Math.max(...campo.lotes.map(([x, , w]) => x + w))
    const H = Math.max(...campo.lotes.map(([, y, , h]) => y + h))
    const s = Math.min((ZONA.x1 - ZONA.x0) / W, (ZONA.z1 - ZONA.z0) / H)
    const ox = (ZONA.x0 + ZONA.x1) / 2 - (W * s) / 2
    const oz = (ZONA.z0 + ZONA.z1) / 2 - (H * s) / 2
    let sanos = 0
    const lotes = campo.lotes.map(([x, y, w, h, estado], i) => ({
      i,
      estado,
      cx: ox + (x + w / 2) * s,
      cz: oz + (y + h / 2) * s,
      w: w * s - 0.05,
      h: h * s - 0.05,
      humedad: campo.humedad?.[i] ?? null,
      colores: estado === 'alerta' ? SECO : estado === 'potrero' ? null : CULTIVOS[sanos++ % CULTIVOS.length],
    }))
    return {
      lotes,
      potrero: lotes.find((l) => l.estado === 'potrero') ?? null,
      estacas: lotes.filter((l) => l.estado !== 'potrero'),
    }
  }, [campo])

  // Cortina de árboles al fondo (y monte al costado en Santa Rita), sin tapar la salida del potrero
  const arboles = useMemo(() => {
    const r = azar(campo.id.length * 97 + 7)
    const lista = []
    for (let x = -3.05; x <= 1.4; x += 0.6) {
      if (potrero && Math.abs(x - potrero.cx) < potrero.w / 2 + 0.35) continue
      lista.push([x + (r() - 0.5) * 0.18, -2.28 + (r() - 0.5) * 0.1, 0.72 + r() * 0.28])
    }
    if (extras.monte) {
      for (let z = -1.6; z <= 2.2; z += 0.62) lista.push([-3.12 + (r() - 0.5) * 0.06, z, 0.62 + r() * 0.22])
    }
    return lista
  }, [campo.id, potrero, extras.monte])

  useLayoutEffect(() => {
    // Colores igual que en la portada (sin el tono del mapa encima)
    grupo.current?.traverse((o) => {
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
      mats.forEach((m) => {
        m.toneMapped = false
        m.needsUpdate = true
      })
    })
  }, [campo])

  useEffect(() => () => objetivoLuz.removeFromParent(), [objetivoLuz])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    const g = grupo.current
    if (!g) return
    if (abierto && escala.current < 0.02) reloj.current = 0 // cada vez que se abre, se vuelve a armar
    if (abierto) reloj.current += dt
    if (reducido) reloj.current = 99
    const objetivo = abierto ? 1 : 0
    escala.current = reducido ? objetivo : THREE.MathUtils.damp(escala.current, objetivo, abierto ? 6 : 8, dt)
    const e = escala.current
    g.visible = e > 0.01
    vivo.current = g.visible
    g.scale.setScalar(Math.max(0.001, e) * ESCALA)
    const flota = reducido ? 0 : Math.sin(reloj.current * 0.7) * 0.03
    g.position.set(posicion[0], posicion[1] + (1 - e) * -0.6 + flota, posicion[2])
    if (luz.current) luz.current.intensity = 1.5 * e
  })

  return (
    <Reloj.Provider value={ctx}>
      <group ref={grupo} visible={false}>
        <directionalLight
          ref={luz}
          position={[-3, 8, 3]}
          color="#fff1da"
          intensity={0}
          target={objetivoLuz}
          castShadow={!movil}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-3.2}
          shadow-camera-right={3.2}
          shadow-camera-top={3.2}
          shadow-camera-bottom={-3.2}
          shadow-normalBias={0.03}
        />
        <primitive object={objetivoLuz} />

        <Aparece modo="crecer" dur={0.55}>
          <Tierra />
        </Aparece>

        {lotes.map((l, n) =>
          l.estado === 'potrero' ? (
            <Aparece key={l.i} modo="caer" demora={0.3 + n * 0.09}>
              <Potrero lote={l} />
            </Aparece>
          ) : (
            <Aparece key={l.i} modo="caer" demora={0.3 + n * 0.09}>
              <Lote lote={l} demora={0.3 + n * 0.09} />
            </Aparece>
          ),
        )}
        {potrero && <Ganado lote={potrero} />}

        <Aparece modo="pop" demora={0.7} position={[2.3, 0, -1.5]}>
          <group position={[-0.15, 0, 1.4]}>
            <Barn />
          </group>
        </Aparece>
        {extras.tajamar && (
          <Aparece modo="pop" demora={0.8} position={[2.2, 0, 1.95]}>
            <group scale={0.7} position={[-1.54, 0.024, 0.96]}>
              <Pond />
            </group>
          </Aparece>
        )}
        {extras.rollos && <Rollos />}
        {arboles.map(([x, z, s], j) => (
          <Aparece key={`${x}-${z}`} modo="pop" demora={0.75 + j * 0.035} position={[x, 0, z]}>
            <Tree x={0} z={0} scale={s} alternate={j % 3 === 0} />
          </Aparece>
        ))}

        <Aparece modo="crecer" demora={0.95} dur={0.7}>
          <Estacion />
        </Aparece>

        {estacas.map((l, n) => (
          <Estaca key={l.i} lote={l} demora={1.25 + n * 0.14} />
        ))}
      </group>
    </Reloj.Provider>
  )
}

// Hace aparecer a sus hijos según el reloj de apertura: 'pop' (escala con rebote),
// 'caer' (bajan desde arriba) o 'crecer' (suben desde el suelo).
function Aparece({ modo = 'pop', demora = 0, dur = 0.6, position = [0, 0, 0], children }) {
  const ref = useRef(null)
  const { reloj, vivo } = useContext(Reloj)
  useFrame(() => {
    const g = ref.current
    if (!g || !vivo.current) return
    const k = limitar((reloj.current - demora) / dur)
    g.visible = k > 0
    if (modo === 'pop') g.scale.setScalar(Math.max(0.001, rebote(k)))
    else if (modo === 'crecer') g.scale.y = Math.max(0.001, suave(k))
    else g.position.y = position[1] + (1 - rebote(k)) * 1.6
  })
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  )
}

function losa(ancho, fondo, alto, radio) {
  const x = -ancho / 2
  const z = -fondo / 2
  const f = new THREE.Shape()
  f.moveTo(x + radio, z)
  f.lineTo(x + ancho - radio, z)
  f.quadraticCurveTo(x + ancho, z, x + ancho, z + radio)
  f.lineTo(x + ancho, z + fondo - radio)
  f.quadraticCurveTo(x + ancho, z + fondo, x + ancho - radio, z + fondo)
  f.lineTo(x + radio, z + fondo)
  f.quadraticCurveTo(x, z + fondo, x, z + fondo - radio)
  f.lineTo(x, z + radio)
  f.quadraticCurveTo(x, z, x + radio, z)
  const g = new THREE.ExtrudeGeometry(f, {
    depth: alto,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    curveSegments: 5,
  })
  g.center()
  g.rotateX(-Math.PI / 2)
  return g
}

function Capa({ ancho, fondo, alto, y, color }) {
  const geo = useMemo(() => losa(ancho, fondo, alto, 0.18), [ancho, fondo, alto])
  useEffect(() => () => geo.dispose(), [geo])
  return (
    <mesh geometry={geo} position={[0, y, 0]} receiveShadow castShadow>
      <meshStandardMaterial color={color} roughness={0.96} />
    </mesh>
  )
}

// Bloque de tierra en capas, como el de la portada, con los caminos internos
function Tierra() {
  return (
    <>
      <Capa ancho={ANCHO - 0.16} fondo={FONDO - 0.16} alto={0.54} y={-0.53} color="#65523f" />
      <Capa ancho={ANCHO - 0.11} fondo={FONDO - 0.11} alto={0.1} y={-0.32} color="#a28754" />
      <Capa ancho={ANCHO - 0.06} fondo={FONDO - 0.06} alto={0.22} y={-0.17} color="#a39163" />
      <Capa ancho={ANCHO} fondo={FONDO} alto={0.12} y={-0.01} color="#91a96b" />
      <Box position={[1.68, 0.07, 0.2]} size={[0.2, 0.035, 4.6]} color={C.camino} />
      <Box position={[2.4, 0.07, -0.45]} size={[1.3, 0.035, 0.18]} color={C.camino} />
    </>
  )
}

// Surcos de un lote, a lo largo del lado más largo
function Surcos({ w, h, color, alto, demora }) {
  const largoEnX = w >= h
  const ancho = largoEnX ? h : w
  const largo = largoEnX ? w : h
  const sep = 0.17
  const n = Math.max(2, Math.floor((ancho - 0.1) / sep))
  const malla = useRef(null)
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    for (let i = 0; i < n; i++) {
      const p = -((n - 1) * sep) / 2 + i * sep
      o.position.set(largoEnX ? 0 : p, SUELO_Y + alto / 2, largoEnX ? p : 0)
      o.scale.set(largoEnX ? largo - 0.12 : 0.09, alto, largoEnX ? 0.09 : largo - 0.12)
      o.updateMatrix()
      malla.current.setMatrixAt(i, o.matrix)
    }
    malla.current.instanceMatrix.needsUpdate = true
  }, [n, largoEnX, largo, alto])
  return (
    <Aparece modo="crecer" demora={demora} dur={0.7}>
      <instancedMesh ref={malla} args={[undefined, undefined, n]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </instancedMesh>
    </Aparece>
  )
}

// Barrido de lectura sobre un lote: pasa una vez al llegar y, si el lote está en alerta, sigue pasando
function Barrido({ lote, color, demora, siempre }) {
  const ref = useRef(null)
  const { reloj, vivo, reducido } = useContext(Reloj)
  const largoEnX = lote.w >= lote.h
  useFrame(() => {
    const m = ref.current
    if (!m || !vivo.current) return
    if (reducido) {
      m.visible = false
      return
    }
    const t = reloj.current - demora
    const periodo = 2.6
    const p = siempre ? (((t % periodo) + periodo) % periodo) / periodo : t / 1.1
    m.visible = t > 0 && p <= 1
    if (!m.visible) return
    const largo = largoEnX ? lote.w : lote.h
    const d = -largo / 2 + 0.05 + p * (largo - 0.1)
    if (largoEnX) m.position.x = d
    else m.position.z = d
    m.material.opacity = 0.75 * Math.sin(p * Math.PI)
  })
  return (
    <mesh ref={ref} position={[0, SUELO_Y + 0.17, 0]} visible={false}>
      <boxGeometry args={largoEnX ? [0.035, 0.34, lote.h] : [lote.w, 0.34, 0.035]} />
      <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}

// Marco que late alrededor de un lote en alerta
function MarcoAlerta({ lote }) {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: C.alerta, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }), [])
  const relleno = useRef(null)
  useEffect(() => () => mat.dispose(), [mat])
  const { reloj, vivo, reducido } = useContext(Reloj)
  useFrame(() => {
    if (!vivo.current) return
    const pulso = reducido ? 1 : 0.5 + 0.5 * Math.sin(reloj.current * 3.2)
    mat.opacity = 0.45 + 0.5 * pulso
    if (relleno.current) relleno.current.material.opacity = 0.08 + 0.12 * pulso
  })
  const t = 0.045
  const { w, h } = lote
  const lados = [
    [0, -h / 2, w + t, t],
    [0, h / 2, w + t, t],
    [-w / 2, 0, t, h + t],
    [w / 2, 0, t, h + t],
  ]
  return (
    <>
      {lados.map(([x, z, a, b], i) => (
        <mesh key={i} position={[x, SUELO_Y + 0.02, z]} material={mat}>
          <boxGeometry args={[a, 0.07, b]} />
        </mesh>
      ))}
      <mesh ref={relleno} position={[0, SUELO_Y + 0.21, 0]}>
        <boxGeometry args={[w - 0.02, 0.003, h - 0.02]} />
        <meshBasicMaterial color={C.alerta} transparent opacity={0.1} depthWrite={false} />
      </mesh>
    </>
  )
}

function Lote({ lote, demora }) {
  const alerta = lote.estado === 'alerta'
  const { suelo, planta } = lote.colores
  return (
    <group position={[lote.cx, 0, lote.cz]}>
      <Box position={[0, 0.08, 0]} size={[lote.w, 0.07, lote.h]} color={suelo} />
      <Surcos w={lote.w} h={lote.h} color={planta} alto={alerta ? 0.05 : 0.1} demora={demora + 0.35} />
      <Barrido lote={lote} color={alerta ? C.alerta : C.lima} demora={demora + 1.3} siempre={alerta} />
      {alerta && <MarcoAlerta lote={lote} />}
    </group>
  )
}

function Rollos() {
  const lista = [
    [2.0, 1.6, 0.3],
    [2.3, 1.95, 1.1],
    [2.05, 2.2, 0.6],
    [2.5, 2.25, 1.8],
  ]
  return lista.map(([x, z, r], i) => (
    <Aparece key={i} modo="pop" demora={0.85 + i * 0.06} position={[x, 0, z]}>
      <mesh position={[0, 0.2, 0]} rotation={[0, r, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, 0.2, 16]} />
        <meshStandardMaterial color="#e6c56a" roughness={0.85} />
      </mesh>
    </Aparece>
  ))
}

// Estación: mástil, panel solar, gabinete y la baliza con ondas de radio
function Estacion() {
  const ondas = useRef([])
  const { reloj, vivo, reducido } = useContext(Reloj)
  useFrame(() => {
    if (!vivo.current) return
    ondas.current.forEach((o, i) => {
      if (!o) return
      const fase = reducido ? 0.3 + i * 0.25 : (reloj.current * 0.35 + i / 3) % 1
      o.scale.setScalar(0.45 + fase * 1.3)
      o.material.opacity = (1 - fase) * 0.45
    })
  })
  return (
    <group position={[TORRE.x, 0.1, TORRE.z]}>
      <Box position={[0, 0.06, 0]} size={[0.5, 0.12, 0.5]} color="#b0b9a2" />
      <mesh position={[0, 0.94, 0]} castShadow>
        <cylinderGeometry args={[0.038, 0.06, 1.88, 10]} />
        <meshStandardMaterial color="#d9e1cc" metalness={0.4} roughness={0.35} />
      </mesh>
      <Box position={[0.08, 0.9, 0.04]} size={[0.24, 0.33, 0.18]} color="#e8e9cf" />
      <Box position={[-0.16, 1.28, 0.16]} rotation={[-0.35, 0, 0]} size={[0.58, 0.035, 0.37]} color="#385368" />
      <mesh position={[0, 1.93, 0]}>
        <sphereGeometry args={[0.075, 16, 12]} />
        <meshBasicMaterial color={C.lima} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(m) => {
            ondas.current[i] = m
          }}
          position={[0, 1.93, 0]}
          rotation-x={-Math.PI / 2}
        >
          <ringGeometry args={[0.41, 0.423, 64]} />
          <meshBasicMaterial color={C.lima} transparent opacity={0.3} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

// Señal por radio desde un equipo hasta la estación: arco tenue y un paquete que lo recorre
function Senal({ desde, demora = 0, periodo = 4, color = C.lima, linea = true }) {
  const bola = useRef(null)
  const trazo = useRef(null)
  const { reloj, vivo, reducido } = useContext(Reloj)
  const a = useMemo(() => new THREE.Vector3(), [])
  const ctrl = useMemo(() => new THREE.Vector3(), [])
  const curva = useMemo(() => new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), TORRE.clone()), [])
  const geo = useMemo(() => {
    if (!linea || typeof desde === 'function') return null
    const c = new THREE.QuadraticBezierCurve3(
      desde.clone(),
      new THREE.Vector3((desde.x + TORRE.x) / 2, 2.7, (desde.z + TORRE.z) / 2),
      TORRE.clone(),
    )
    return new THREE.BufferGeometry().setFromPoints(c.getPoints(40))
  }, [desde, linea])
  useEffect(() => () => geo?.dispose(), [geo])

  useFrame(() => {
    if (!vivo.current) return
    const t = reloj.current - demora
    if (trazo.current) trazo.current.material.opacity = reducido ? 0.25 : 0.25 * suave(limitar(t / 0.6))
    const b = bola.current
    if (!b) return
    if (reducido || t < 0) {
      b.visible = false
      return
    }
    const k = ((t % periodo) / periodo) * (periodo / 1.6)
    b.visible = k <= 1
    if (!b.visible) return
    a.copy(typeof desde === 'function' ? desde() : desde)
    ctrl.set((a.x + TORRE.x) / 2, 2.7, (a.z + TORRE.z) / 2)
    curva.v0.copy(a)
    curva.v1.copy(ctrl)
    curva.getPoint(k, b.position)
  })
  return (
    <>
      {geo && (
        <line ref={trazo} geometry={geo}>
          <lineBasicMaterial color={color} transparent opacity={0} />
        </line>
      )}
      <mesh ref={bola} visible={false}>
        <sphereGeometry args={[0.055, 10, 8]} />
        <meshBasicMaterial color={color === C.lima ? '#e1ffad' : color} />
      </mesh>
    </>
  )
}

// Estaca de la portada: se clava en el lote, mide y manda el dato a la estación
function Estaca({ lote, demora }) {
  const baja = lote.estado === 'alerta' || (lote.humedad != null && lote.humedad < 22)
  const color = baja ? C.alerta : C.lima
  const anillo = useRef(null)
  const { reloj, vivo, reducido } = useContext(Reloj)
  const punta = useMemo(() => new THREE.Vector3(lote.cx, 0.69, lote.cz), [lote])
  useFrame(() => {
    const m = anillo.current
    if (!m || !vivo.current) return
    const t = reloj.current - demora - 0.5
    if (reducido) {
      m.scale.setScalar(1)
      m.material.opacity = 0.6
      return
    }
    const periodo = baja ? 1.3 : 2.4
    const fase = t < 0 ? 0 : (t % periodo) / periodo
    m.scale.setScalar(0.4 + fase * 1.5)
    m.material.opacity = t < 0 ? 0 : (baja ? 0.9 : 0.6) * (1 - fase)
  })
  return (
    <>
      <Aparece modo="caer" demora={demora} dur={0.5} position={[lote.cx, 0.59, lote.cz]}>
        <mesh position={[0, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.027, 0.038, 0.43, 8]} />
          <meshStandardMaterial color="#e3e6d1" metalness={0.25} roughness={0.4} />
        </mesh>
        <Box position={[0, 0.025, 0]} size={[0.14, 0.12, 0.14]} color={baja ? '#f1c9a6' : '#d9e8b3'} />
        <mesh position={[0, 0.096, 0]}>
          <sphereGeometry args={[0.044, 12, 8]} />
          <meshBasicMaterial color={color} />
        </mesh>
      </Aparece>
      <mesh ref={anillo} position={[lote.cx, SUELO_Y + 0.11, lote.cz]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.2, 0.225, 48]} />
        <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <Senal desde={punta} demora={demora + 0.8} periodo={baja ? 2.2 : 4} color={color} />
    </>
  )
}

// Pastura cercada con postes y alambre, como el corral de la portada
function Potrero({ lote }) {
  const { cx, cz, w, h } = lote
  const postes = useMemo(() => {
    const p = []
    const nx = Math.max(2, Math.round(w / 0.45))
    const nz = Math.max(2, Math.round(h / 0.45))
    for (let i = 0; i <= nx; i++) {
      const x = -w / 2 + (i * w) / nx
      p.push([x, -h / 2], [x, h / 2])
    }
    for (let i = 1; i < nz; i++) {
      const z = -h / 2 + (i * h) / nz
      p.push([-w / 2, z], [w / 2, z])
    }
    return p
  }, [w, h])
  return (
    <group position={[cx, 0, cz]}>
      <Box position={[0, 0.085, 0]} size={[w, 0.08, h]} color={C.pastura} />
      {postes.map(([x, z], i) => (
        <Box key={i} position={[x, 0.27, z]} size={[0.045, 0.3, 0.045]} color={C.poste} />
      ))}
      {[0.24, 0.36].map((y) => (
        <group key={y}>
          <Box position={[0, y, -h / 2]} size={[w, 0.022, 0.022]} color={C.alambre} />
          <Box position={[0, y, h / 2]} size={[w, 0.022, 0.022]} color={C.alambre} />
          <Box position={[-w / 2, y, 0]} size={[0.022, 0.022, h]} color={C.alambre} />
          <Box position={[w / 2, y, 0]} size={[0.022, 0.022, h]} color={C.alambre} />
        </group>
      ))}
    </group>
  )
}

const VACA_AFUERA = 0 // índice de la vaca 214

// Vaca de bloques, como las de la portada, con el collar a la vista
function Vaca({ refGrupo, refCollar, indice }) {
  return (
    <group ref={refGrupo}>
      <Box position={[0, 0.22, 0]} size={[0.2, 0.2, 0.36]} color={C.vaca} />
      <Box position={[0, 0.29, 0.24]} size={[0.16, 0.16, 0.16]} color={indice % 2 ? '#40534a' : '#e5dfca'} />
      <Box position={[0.02, 0.325, -0.045]} size={[0.13, 0.014, 0.17]} color="#43544a" />
      {[-0.065, 0.065].flatMap((a) =>
        [-0.115, 0.115].map((b) => <Box key={`${a}-${b}`} position={[a, 0.07, b]} size={[0.035, 0.14, 0.04]} color="#746f58" />),
      )}
      <mesh ref={refCollar} position={[0, 0.27, 0.15]}>
        <boxGeometry args={[0.21, 0.055, 0.05]} />
        <meshStandardMaterial color="#92b46b" />
      </mesh>
    </group>
  )
}

function Ganado({ lote }) {
  const N = 9
  const { reloj, vivo, reducido } = useContext(Reloj)
  const minX = lote.cx - lote.w / 2 + 0.2
  const maxX = lote.cx + lote.w / 2 - 0.2
  const minZ = lote.cz - lote.h / 2 + 0.25
  const maxZ = lote.cz + lote.h / 2 - 0.25
  const vacas = useRef([])
  const collarAfuera = useRef(null)
  const aviso = useRef(null)
  const anilloAviso = useRef(null)
  const estado = useMemo(() => {
    const r = azar(11)
    return Array.from({ length: N }, () => {
      const x = minX + r() * (maxX - minX)
      const z = minZ + r() * (maxZ - minZ)
      return { x, z, tx: x, tz: z, espera: r() * 2, rumbo: r() * Math.PI * 2, r }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lote])
  const naranja = useMemo(() => new THREE.Color(C.alerta), [])
  const verde = useMemo(() => new THREE.Color('#92b46b'), [])

  useFrame((_, d) => {
    if (!vivo.current) return
    const dt = Math.min(d, 0.1)
    const t = reloj.current
    estado.forEach((v, i) => {
      const el = vacas.current[i]
      if (!el) return
      // aparecen de a una después de que cae el potrero
      const k = limitar((t - 0.9 - i * 0.05) / 0.4)
      el.scale.setScalar(Math.max(0.001, rebote(k)) * 0.8)
      if (i === VACA_AFUERA) {
        // Ciclo de 12 s: pasta adentro, sale por el norte, queda afuera (alerta) y vuelve
        const c = Math.max(0, t - 1.5) % 12
        const borde = lote.cz - lote.h / 2
        const afuera = borde - 0.42
        let z = v.z
        if (reducido) z = afuera
        else if (c < 4) z = THREE.MathUtils.lerp(v.z, minZ, c / 4)
        else if (c < 6) z = THREE.MathUtils.lerp(minZ, afuera, (c - 4) / 2)
        else if (c < 9) z = afuera
        else z = THREE.MathUtils.lerp(afuera, v.z, (c - 9) / 3)
        el.position.set(v.x, 0.12, z)
        el.rotation.y = c >= 9 ? 0 : Math.PI
        const fuera = z < borde
        if (collarAfuera.current) collarAfuera.current.color.copy(fuera ? naranja : verde)
        if (aviso.current) {
          aviso.current.visible = fuera
          aviso.current.position.set(v.x, 0.85 + (reducido ? 0 : Math.sin(t * 4) * 0.05), z)
          aviso.current.rotation.y = t * 1.5
        }
        if (anilloAviso.current) {
          anilloAviso.current.visible = fuera
          anilloAviso.current.position.set(v.x, 0.13, z)
          const f = reducido ? 0.5 : (t % 1.2) / 1.2
          anilloAviso.current.scale.setScalar(0.6 + f * 1.2)
          anilloAviso.current.material.opacity = 0.9 * (1 - f)
        }
        return
      }
      if (!reducido) {
        v.espera -= dt
        const dx = v.tx - v.x
        const dz = v.tz - v.z
        const dist = Math.hypot(dx, dz)
        if (dist < 0.02) {
          if (v.espera <= 0) {
            v.tx = minX + v.r() * (maxX - minX)
            v.tz = minZ + v.r() * (maxZ - minZ)
            v.espera = 1.5 + v.r() * 3
          }
        } else {
          const vel = 0.16 * dt
          v.x += (dx / dist) * Math.min(vel, dist)
          v.z += (dz / dist) * Math.min(vel, dist)
          v.rumbo = THREE.MathUtils.damp(v.rumbo, Math.atan2(dx, dz), 6, dt)
        }
      }
      el.position.set(v.x, 0.12, v.z)
      el.rotation.y = v.rumbo
    })
  })

  const posVaca = (i) => () => {
    const el = vacas.current[i]
    return el ? el.position.clone().setY(0.45) : new THREE.Vector3()
  }

  return (
    <>
      {estado.map((_, i) => (
        <Vaca
          key={i}
          indice={i}
          refGrupo={(el) => {
            vacas.current[i] = el
          }}
          refCollar={i === VACA_AFUERA ? (m) => (collarAfuera.current = m?.material ?? null) : undefined}
        />
      ))}
      {/* aviso sobre la vaca que salió de la cerca */}
      <mesh ref={aviso} visible={false}>
        <octahedronGeometry args={[0.1, 0]} />
        <meshBasicMaterial color={C.alerta} />
      </mesh>
      <mesh ref={anilloAviso} rotation-x={-Math.PI / 2} visible={false}>
        <ringGeometry args={[0.26, 0.29, 40]} />
        <meshBasicMaterial color={C.alerta} transparent depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {[2, 4, 7].map((i, k) => (
        <Senal key={i} desde={posVaca(i)} demora={2 + k * 1.1} periodo={4.4} linea={false} />
      ))}
      <Senal desde={posVaca(VACA_AFUERA)} demora={1.8} periodo={1.8} color={C.alerta} linea={false} />
    </>
  )
}
