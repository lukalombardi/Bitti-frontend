import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import {
  Barn, Box, Cow, Fence, Field, HERD, LIME, Pond, SENSORS, STATION, Sensor, Signal, Terrain, Tower, Tree, TREES,
} from '../hero3d/LandscapeScene.jsx'

// Diorama de las preguntas frecuentes. Es el mismo campo del inicio (se reutilizan sus piezas)
// y cada pregunta tiene un lugar: la cámara se acerca y ahí se arma su mini escena animada.
// El orden es el mismo que PREGUNTAS en data/contenido.js.
//   ancla: donde flota el punto que abre la pregunta (coordenadas del campo)
//   foco:  a dónde mira la cámara cuando la pregunta está abierta
//   zoom:  acercamiento relativo a la vista general
export const LUGARES = [
  { ancla: [0.65, 1.25, -0.35], foco: [0.5, 1.7, -0.3], zoom: 1.35 }, // señal → estación
  { ancla: [0.15, 1.0, -1.4], foco: [0.15, 1.4, -1.4], zoom: 2.2 }, // sin dispositivos → casa
  { ancla: [-1.65, 0.8, 1.05], foco: [-1.6, 1.35, 1.05], zoom: 2.3 }, // estaca y collar → lote
  { ancla: [0.15, 0.55, 1.23], foco: [0.15, 1.15, 1.23], zoom: 2.2 }, // agrobot → lote del medio
  { ancla: [-2.2, 0.45, -1.6], foco: [0, 0.1, 0], zoom: 0.5 }, // varios campos → vista lejana
  { ancla: [0.8, 0.75, 2.28], foco: [0.75, 0.55, 2.2], zoom: 2.3 }, // precio → tranquera
]

const OFFSET = new THREE.Vector3(8, 7.1, 9)
const VISTA_GENERAL = { foco: [0, 0.35, 0], zoom: 1 }
// Giro para que los paneles queden de frente a la cámara isométrica.
const DE_FRENTE = Math.atan2(OFFSET.x, OFFSET.z)

export default function CampoPreguntas({ activa, animar, marcadores, onContextLost }) {
  return (
    <Canvas
      orthographic
      camera={{ position: [8, 7.1, 9], zoom: 60, near: -30, far: 60 }}
      dpr={[1, 1.5]}
      shadows={{ type: THREE.PCFSoftShadowMap }}
      frameloop={animar ? 'always' : 'demand'}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
    >
      <Escena activa={activa} animar={animar} marcadores={marcadores} onContextLost={onContextLost} />
    </Canvas>
  )
}

function Escena({ activa, animar, marcadores, onContextLost }) {
  const { camera, size, gl, invalidate } = useThree()
  const mundo = useRef(null)
  const reloj = useRef(0)
  const foco = useRef(new THREE.Vector3(...VISTA_GENERAL.foco))
  const zoom = useRef(1)
  const primera = useRef(true)
  const punto = useMemo(() => new THREE.Vector3(), [])
  const destino = useMemo(() => new THREE.Vector3(), [])

  useLayoutEffect(() => { invalidate() }, [activa, animar, size.width, size.height, invalidate])

  useEffect(() => {
    const perdido = (event) => {
      event.preventDefault()
      onContextLost()
    }
    gl.domElement.addEventListener('webglcontextlost', perdido)
    return () => gl.domElement.removeEventListener('webglcontextlost', perdido)
  }, [gl, onContextLost])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const lugar = LUGARES[activa] ?? VISTA_GENERAL
    destino.set(...lugar.foco)
    if (animar && !primera.current) {
      const k = 1 - Math.exp(-3.2 * dt)
      foco.current.lerp(destino, k)
      zoom.current += (lugar.zoom - zoom.current) * k
      reloj.current += dt
      mundo.current.position.y = Math.sin(reloj.current * 0.7) * 0.05
    } else {
      foco.current.copy(destino)
      zoom.current = lugar.zoom
    }
    primera.current = false

    // En pantallas anchas la tarjeta tapa abajo a la izquierda: el campo se corre a la derecha y hacia arriba sin recortar el lienzo.
    const ancho = size.width > 560
    const corrimiento = ancho ? size.width * 0.1 : 0
    const subida = ancho ? size.height * 0.13 : 0
    camera.setViewOffset(size.width, size.height, -corrimiento, subida, size.width, size.height)
    camera.zoom = Math.min((size.width - corrimiento * 2) / 9.25, (size.height - subida * 2) / 7.4) * zoom.current
    camera.position.copy(foco.current).add(OFFSET)
    camera.lookAt(foco.current)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    mundo.current.updateMatrixWorld()

    // Los puntos son botones HTML: se ubican proyectando su ancla 3D a la pantalla.
    LUGARES.forEach((l, i) => {
      const el = marcadores.current[i]
      if (!el) return
      punto.set(...l.ancla)
      mundo.current.localToWorld(punto)
      punto.project(camera)
      const x = ((punto.x + 1) / 2) * size.width
      const y = ((1 - punto.y) / 2) * size.height
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      el.dataset.fuera = String(Math.abs(punto.x) > 0.96 || Math.abs(punto.y) > 0.94)
    })
  })

  return (
    <>
      <ambientLight intensity={1.15} />
      <hemisphereLight args={['#dcefcf', '#594d35', 1.5]} />
      <directionalLight
        position={[-3, 8, 3]} intensity={3.2} color="#ffeed3" castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-5} shadow-camera-right={5}
        shadow-camera-top={5} shadow-camera-bottom={-5}
        shadow-normalBias={0.03} shadow-bias={-0.0001}
      />
      <directionalLight position={[5, 3, -5]} color="#b2d7ed" intensity={1.2} />
      <group ref={mundo}>
        <Terrain />
        <Field x={-1.65} z={-1.18} color="#72974a" crop="#a4c867" />
        <Field x={-1.65} z={1.05} color="#537940" crop="#88b757" />
        <Field x={0.15} z={1.23} width={0.9} depth={1.86} color="#aaa35e" crop="#d2c574" />
        <Box position={[1.97, 0.085, 1.15]} size={[2.12, 0.08, 2.12]} color="#638a4c" />
        <Fence />
        <Pond />
        <Barn />
        {TREES.map(([x, z, scale], i) => <Tree key={i} x={x} z={z} scale={scale} alternate={i % 3 === 0} />)}
        {HERD.map(([x, z, rotation], i) => <Cow key={i} x={x} z={z} rotation={rotation} index={i} active={animar} highlighted={false} />)}
        <Tower active={animar} highlighted={activa === 0} />
        {SENSORS.map((position, i) => (
          <group key={i}>
            <Sensor position={position} highlighted={activa === 0 || (activa === 2 && i === 1)} />
            <Signal from={position} index={i} active={animar} highlighted={activa === 0} />
          </group>
        ))}

        <EscenaSenal presente={activa === 0} animar={animar} />
        <EscenaGestion presente={activa === 1} animar={animar} />
        <EscenaPrototipo presente={activa === 2} animar={animar} />
        <EscenaAgrobot presente={activa === 3} animar={animar} />
        <EscenaCampos presente={activa === 4} animar={animar} />
        <EscenaTranquera presente={activa === 5} animar={animar} />
      </group>
    </>
  )
}

// Aparece y desaparece escalando desde su propio centro. Sin animación, salta directo.
function useAparicion(presente, animar) {
  const grupo = useRef(null)
  const p = useRef(presente ? 1 : 0)
  useFrame((_, delta) => {
    const meta = presente ? 1 : 0
    p.current = animar ? THREE.MathUtils.damp(p.current, meta, 5, Math.min(delta, 0.05)) : meta
    if (!grupo.current) return
    grupo.current.visible = p.current > 0.01
    grupo.current.scale.setScalar(Math.max(p.current, 0.001))
  })
  return [grupo, p]
}

function useReloj(animar, presente) {
  const t = useRef(0)
  useFrame((_, delta) => {
    if (animar && presente) t.current += Math.min(delta, 0.05)
  })
  return t
}

function Mat({ color, opacity = 1, basic = false }) {
  const transparente = opacity < 1
  return basic
    ? <meshBasicMaterial color={color} transparent={transparente} opacity={opacity} depthWrite={!transparente} />
    : <meshStandardMaterial color={color} roughness={0.7} transparent={transparente} opacity={opacity} />
}

// 01 · Señal: los datos suben por radio a la estación y de ahí a internet.
function EscenaSenal({ presente, animar }) {
  const [grupo] = useAparicion(presente, animar)
  const t = useReloj(animar, presente)
  const paquetes = useRef([])
  useFrame(() => {
    paquetes.current.forEach((m, i) => {
      if (!m) return
      const fase = animar ? (t.current * 0.45 + i / 3) % 1 : 0.5 + i * 0.12
      m.position.y = 0.12 + fase * 0.78
      m.material.opacity = Math.sin(fase * Math.PI)
    })
  })
  return (
    <group ref={grupo} position={[STATION[0], STATION[1], STATION[2]]}>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.012, 0.012, 0.8, 6]} /><Mat basic color={LIME} opacity={0.45} /></mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(n) => { paquetes.current[i] = n }}><boxGeometry args={[0.07, 0.07, 0.07]} /><meshBasicMaterial color="#e1ffad" transparent /></mesh>
      ))}
      <group position={[0, 1.05, 0]}>
        <mesh scale={[1.3, 0.8, 1]}><icosahedronGeometry args={[0.2, 1]} /><Mat color="#f1f3e8" /></mesh>
        <mesh position={[-0.2, -0.04, 0.05]}><icosahedronGeometry args={[0.15, 1]} /><Mat color="#e3e9d6" /></mesh>
        <mesh position={[0.21, -0.05, -0.03]}><icosahedronGeometry args={[0.13, 1]} /><Mat color="#e8eddc" /></mesh>
        <mesh position={[0, -0.13, 0]} rotation-x={-Math.PI / 2}><ringGeometry args={[0.32, 0.335, 40]} /><Mat basic color={LIME} opacity={0.6} /></mesh>
      </group>
    </group>
  )
}

// 02 · Sin dispositivos: la gestión vive en la casa. Un tablero con campañas y rinde.
const BARRAS = [0.22, 0.34, 0.27, 0.42]
function EscenaGestion({ presente, animar }) {
  const [grupo] = useAparicion(presente, animar)
  const t = useReloj(animar, presente)
  const barras = useRef([])
  useFrame(() => {
    barras.current.forEach((m, i) => {
      if (!m) return
      const h = BARRAS[i] * (animar ? 0.8 + 0.2 * Math.sin(t.current * 1.6 + i * 1.3) : 1)
      m.scale.y = h
      m.position.y = -0.2 + h / 2
    })
  })
  return (
    <group ref={grupo} position={[0.15, 1.75, -1.4]}>
      <group rotation-y={DE_FRENTE} rotation-x={-0.12} scale={1.25}>
        <Box position={[0, 0, -0.02]} size={[1.05, 0.68, 0.05]} color="#10303a" />
        <Box position={[-0.3, 0.24, 0.01]} size={[0.32, 0.035, 0.01]} color="#c9f66b" />
        <Box position={[0.33, 0.24, 0.01]} size={[0.18, 0.035, 0.01]} color="#4f7b67" />
        {BARRAS.map((_, i) => (
          <mesh key={i} ref={(n) => { barras.current[i] = n }} position={[-0.33 + i * 0.22, 0, 0.02]}>
            <boxGeometry args={[0.13, 1, 0.02]} />
            <meshBasicMaterial color={i === 3 ? '#c9f66b' : '#6fa255'} />
          </mesh>
        ))}
        <Box position={[0, -0.22, 0.01]} size={[0.9, 0.01, 0.01]} color="#4f7b67" />
      </group>
      <mesh position={[0, -0.5, 0]}><cylinderGeometry args={[0.01, 0.01, 0.35, 6]} /><Mat basic color={LIME} opacity={0.5} /></mesh>
    </group>
  )
}

// 03 · Estaca y collar: se muestran como prototipo (marco de líneas), todavía no a la venta.
function EscenaPrototipo({ presente, animar }) {
  const [grupo] = useAparicion(presente, animar)
  const t = useReloj(animar, presente)
  const giro = useRef(null)
  const collar = useRef(null)
  useFrame(() => {
    if (!giro.current) return
    giro.current.rotation.y = animar ? t.current * 0.6 : 0.6
    giro.current.position.y = animar ? Math.sin(t.current * 1.4) * 0.05 : 0
    collar.current.rotation.set(0.5 + Math.sin(t.current) * 0.1, t.current * -1.1, 0.2)
  })
  return (
    <group ref={grupo} position={[-1.65, 1.5, 1.05]}>
      <group scale={1.45}>
      <group ref={giro}>
        <mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.035, 0.05, 0.5, 8]} /><Mat color="#e3e6d1" /></mesh>
        <Box position={[0, 0.2, 0]} size={[0.2, 0.2, 0.2]} color="#d9e8b3" />
        <Box position={[0, 0.31, 0]} size={[0.21, 0.025, 0.21]} color="#c9f66b" />
        <mesh position={[0.07, 0.2, 0.101]}><circleGeometry args={[0.018, 10]} /><meshBasicMaterial color="#4d8655" /></mesh>
        <mesh position={[0, 0.05, 0]}><boxGeometry args={[0.46, 0.86, 0.46]} /><meshBasicMaterial color={LIME} wireframe transparent opacity={0.55} /></mesh>
      </group>
      <group ref={collar} position={[0.48, 0.12, 0]}>
        <mesh><torusGeometry args={[0.16, 0.028, 8, 32]} /><Mat color="#e3e6d1" /></mesh>
        <Box position={[0, -0.17, 0]} size={[0.09, 0.07, 0.07]} color="#c9f66b" />
      </group>
      <mesh position={[0, -0.47, 0]} rotation-x={-Math.PI / 2}><ringGeometry args={[0.42, 0.435, 48]} /><Mat basic color={LIME} opacity={0.7} /></mesh>
      </group>
    </group>
  )
}

// 04 · Agrobot: el asistente sobrevuela el lote y contesta con burbujas de chat.
function EscenaAgrobot({ presente, animar }) {
  const [grupo] = useAparicion(presente, animar)
  const t = useReloj(animar, presente)
  const robot = useRef(null)
  const burbujas = useRef([])
  useFrame(() => {
    if (!robot.current) return
    robot.current.position.y = animar ? Math.sin(t.current * 1.8) * 0.06 : 0
    robot.current.rotation.z = animar ? Math.sin(t.current * 0.9) * 0.06 : 0
    burbujas.current.forEach((b, i) => {
      if (!b) return
      const fase = animar ? (t.current * 0.32 + i * 0.5) % 1 : 0.35 + i * 0.3
      b.position.y = 0.2 + fase * 0.55
      const o = Math.min(1, Math.sin(fase * Math.PI) * 1.6)
      b.children.forEach((c) => { c.material.opacity = o })
    })
  })
  return (
    <group ref={grupo} position={[0.15, 1.25, 1.23]}>
      <group rotation-y={DE_FRENTE} scale={1.4}>
        <group ref={robot}>
          <mesh castShadow><capsuleGeometry args={[0.17, 0.1, 6, 16]} /><Mat color="#f1f3e8" /></mesh>
          <Box position={[0, 0.04, 0.155]} size={[0.25, 0.13, 0.03]} color="#043c2c" />
          {[-0.06, 0.06].map((x) => <mesh key={x} position={[x, 0.045, 0.175]}><sphereGeometry args={[0.022, 10, 8]} /><meshBasicMaterial color="#ccf46c" /></mesh>)}
          <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.25, 0.25, 0.02, 28]} /><Mat color="#89cc2c" /></mesh>
          <mesh position={[0, 0.31, 0]}><cylinderGeometry args={[0.12, 0.14, 0.11, 20]} /><Mat color="#89cc2c" /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.2, -0.04, 0]} rotation-z={s * 0.5}><capsuleGeometry args={[0.03, 0.08, 4, 8]} /><Mat color="#e3e6d1" /></mesh>)}
        </group>
        {[0, 1].map((i) => (
          <group key={i} ref={(n) => { burbujas.current[i] = n }} position={[i ? -0.42 : 0.42, 0.3, 0]}>
            <mesh><boxGeometry args={[0.36, 0.17, 0.02]} /><meshBasicMaterial color={i ? '#c9f66b' : '#f1f3e8'} transparent /></mesh>
            <mesh position={[-0.03, 0.025, 0.012]}><boxGeometry args={[0.22, 0.022, 0.005]} /><meshBasicMaterial color="#10303a" transparent /></mesh>
            <mesh position={[-0.07, -0.03, 0.012]}><boxGeometry args={[0.14, 0.022, 0.005]} /><meshBasicMaterial color="#10303a" transparent /></mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

// 05 · Varios campos: la cámara se aleja y aparecen otros campos conectados al tuyo.
const OTROS = [
  { pos: [5.4, -0.2, -4.8], cultivo: ['#6f9a52', '#b3cf74'] },
  { pos: [-5.4, -0.2, 4.8], cultivo: ['#a79f5b', '#d8c979'] },
]
function EscenaCampos({ presente, animar }) {
  const [grupo, p] = useAparicion(presente, animar)
  const t = useReloj(animar, presente)
  const campos = useRef([])
  const lineas = useRef([])
  const geometrias = useMemo(() => OTROS.map(({ pos }) => {
    const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.3, 0), new THREE.Vector3(pos[0] / 2, 2.2, pos[2] / 2), new THREE.Vector3(pos[0], 0.6, pos[2]))
    const g = new THREE.BufferGeometry().setFromPoints(curva.getPoints(48))
    return g
  }), [])
  useEffect(() => () => geometrias.forEach((g) => g.dispose()), [geometrias])
  useLayoutEffect(() => { lineas.current.forEach((l) => l?.computeLineDistances()) }, [])
  useFrame(() => {
    campos.current.forEach((c, i) => {
      if (!c) return
      const lejos = (1 - p.current) * 2.5
      const [x, y, z] = OTROS[i].pos
      c.position.set(x * (1 + lejos * 0.1), y + (animar ? Math.sin(t.current * 0.8 + i * 2) * 0.08 : 0), z * (1 + lejos * 0.1))
    })
    lineas.current.forEach((l) => { if (l) l.material.dashOffset = animar ? -t.current * 0.6 : 0 })
  })
  return (
    <group ref={grupo}>
      {OTROS.map(({ cultivo }, i) => (
        <group key={i} ref={(n) => { campos.current[i] = n }} scale={2.2}>
          <group scale={0.2}>
            <Terrain />
            <Field x={-1.1} z={-0.4} width={3.4} depth={3.6} color={cultivo[0]} crop={cultivo[1]} />
            <Tree x={2.2} z={-1.6} scale={1.3} />
            <Tree x={2.4} z={1.2} scale={1.1} alternate />
          </group>
          <group position={[0, 0.75, 0]}>
            <mesh><sphereGeometry args={[0.09, 16, 12]} /><meshBasicMaterial color="#c9f66b" /></mesh>
            <mesh position={[0, -0.14, 0]} rotation-x={Math.PI}><coneGeometry args={[0.06, 0.16, 12]} /><meshBasicMaterial color="#c9f66b" /></mesh>
          </group>
        </group>
      ))}
      {geometrias.map((g, i) => (
        <line key={i} ref={(n) => { lineas.current[i] = n }} geometry={g}>
          <lineDashedMaterial color={LIME} dashSize={0.18} gapSize={0.12} transparent opacity={0.7} />
        </line>
      ))}
    </group>
  )
}

// 06 · Cuánto cuesta: la tranquera se abre para los productores de las primeras pruebas y crece un brote.
function EscenaTranquera({ presente, animar }) {
  const hoja = useRef(null)
  const apertura = useRef(presente ? 1 : 0)
  const [brote] = useAparicion(presente, animar)
  const t = useReloj(animar, presente)
  useFrame((_, delta) => {
    const meta = presente ? 1 : 0
    apertura.current = animar ? THREE.MathUtils.damp(apertura.current, meta, 2.5, Math.min(delta, 0.05)) : meta
    if (hoja.current) hoja.current.rotation.y = -apertura.current * 1.35
    if (brote.current && animar) brote.current.rotation.z = Math.sin(t.current * 1.5) * 0.06
  })
  return (
    <group>
      <Box position={[0.55, 0.26, 2.28]} size={[0.05, 0.4, 0.05]} color="#ddd9b6" />
      {/* bisagra en el poste de la esquina, la hoja va hacia -x */}
      <group ref={hoja} position={[1.04, 0, 2.28]}>
        {[0.16, 0.3, 0.42].map((y) => <Box key={y} position={[-0.24, y, 0]} size={[0.46, 0.03, 0.025]} color={presente ? '#c9f66b' : '#e4e3c4'} />)}
        <Box position={[-0.46, 0.29, 0]} size={[0.03, 0.3, 0.025]} color={presente ? '#c9f66b' : '#e4e3c4'} />
        <Box position={[-0.24, 0.29, 0]} size={[0.47, 0.025, 0.02]} rotation={[0, 0, 0.5]} color={presente ? '#a9d65a' : '#d4d3b3'} />
      </group>
      <group ref={brote} position={[0.45, 0.09, 2.48]}>
        <group scale={1.8}>
        <mesh position={[0, 0.02, 0]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.12, 14, 10]} /><Mat color="#8a6c48" /></mesh>
        <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.012, 0.016, 0.26, 6]} /><Mat color="#6aa043" /></mesh>
        <mesh position={[-0.07, 0.27, 0]} rotation-z={0.7} scale={[1, 0.45, 0.6]}><sphereGeometry args={[0.08, 12, 8]} /><Mat color="#8acc2c" /></mesh>
        <mesh position={[0.07, 0.31, 0]} rotation-z={-0.7} scale={[1, 0.45, 0.6]}><sphereGeometry args={[0.08, 12, 8]} /><Mat color="#c9f66b" /></mesh>
        </group>
      </group>
    </group>
  )
}
