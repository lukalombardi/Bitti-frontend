import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { HERD, LIME, SENSORS, STATION, TREES } from './constants.js'
import { CowPin, HerdFocus, NetFocus, SoilFocus } from './ModeFocus.jsx'

export { HERD, LIME, SENSORS, STATION, TREES }

export default function LandscapeScene({ active, mode, onContextLost }) {
  return (
    <Canvas
      orthographic
      camera={{ position: [8, 7.1, 9], zoom: 60, near: .1, far: 60 }}
      dpr={[1, 1.5]}
      shadows={{ type: THREE.PCFSoftShadowMap }}
      flat
      frameloop={active ? 'always' : 'demand'}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
    >
      <Scene active={active} mode={mode} onContextLost={onContextLost} />
    </Canvas>
  )
}

function Scene({ active, mode, onContextLost }) {
  const { camera, size, gl, invalidate } = useThree()
  const world = useRef(null)
  const time = useRef(0)
  const pointer = useRef({ x: 0, y: 0 })

  useLayoutEffect(() => {
    camera.zoom = Math.min(size.width / 9.25, size.height / 7.4)
    camera.lookAt(0, .35, 0)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, size.width, size.height, invalidate])

  useEffect(() => {
    const lost = (event) => {
      event.preventDefault()
      onContextLost()
    }
    gl.domElement.addEventListener('webglcontextlost', lost)
    return () => gl.domElement.removeEventListener('webglcontextlost', lost)
  }, [gl, onContextLost])

  useEffect(() => {
    if (!active || !window.matchMedia('(pointer: fine)').matches) return
    const move = (event) => {
      pointer.current.x = (event.clientX / window.innerWidth - .5) * 2
      pointer.current.y = (event.clientY / window.innerHeight - .5) * 2
    }
    const reset = () => { pointer.current.x = 0; pointer.current.y = 0 }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('blur', reset)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('blur', reset)
    }
  }, [active])

  useFrame((_, delta) => {
    if (!active || !world.current) return
    const dt = Math.min(delta, .05)
    time.current += dt
    world.current.position.y = Math.sin(time.current * .7) * .065
    world.current.rotation.y = THREE.MathUtils.damp(world.current.rotation.y, pointer.current.x * .09 + Math.sin(time.current * .16) * .035, 2.2, dt)
    world.current.rotation.x = THREE.MathUtils.damp(world.current.rotation.x, pointer.current.y * .035, 2.2, dt)
  })

  return (
    <>
      <ambientLight intensity={.32} />
      <hemisphereLight args={['#e4f2d6', '#3a3326', .75]} />
      <directionalLight
        position={[-3, 8, 3]} intensity={2.1} color="#fff1da" castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-5} shadow-camera-right={5}
        shadow-camera-top={5} shadow-camera-bottom={-5}
        shadow-normalBias={.03} shadow-bias={-.0001}
      />
      <directionalLight position={[5, 3, -5]} color="#a9cfe6" intensity={.45} />
      <group ref={world}>
        <Terrain />
        <Field x={-1.65} z={-1.18} color="#72974a" crop="#a4c867" />
        <Field x={-1.65} z={1.05} color="#537940" crop="#88b757" />
        <Field x={.15} z={1.23} width={.9} depth={1.86} color="#aaa35e" crop="#d2c574" />
        <Box position={[1.97, .085, 1.15]} size={[2.12, .08, 2.12]} color={mode === 'rodeo' ? '#46703c' : '#638a4c'} />
        <Fence />
        <Pond />
        <Barn />
        {TREES.map(([x, z, scale], i) => <Tree key={i} x={x} z={z} scale={scale} alternate={i % 3 === 0} />)}
        {HERD.map(([x, z, rotation], i) => <Cow key={i} x={x} z={z} rotation={rotation} index={i} active={active} highlighted={mode === 'rodeo'} pin />)}
        <Tower active={active} highlighted={mode === 'red'} />
        {SENSORS.map((position, i) => (
          <group key={i}>
            <Sensor position={position} highlighted={mode === 'suelo' && i < 2} />
            <Signal from={position} index={i} active={active} highlighted={mode === 'red' || (mode === 'suelo' && i < 2) || (mode === 'rodeo' && i === 2)} burst={mode === 'red'} />
          </group>
        ))}
        <SoilFocus on={mode === 'suelo'} active={active} />
        <HerdFocus on={mode === 'rodeo'} active={active} />
        <NetFocus on={mode === 'red'} active={active} />
        <Survey active={active} mode={mode} />
      </group>
    </>
  )
}

export function Box({ position, size, color, rotation, ...props }) {
  return <mesh position={position} rotation={rotation} castShadow receiveShadow {...props}><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={.8} /></mesh>
}

function roundedSlab(width, depth, height, radius) {
  const x = -width / 2, z = -depth / 2
  const shape = new THREE.Shape()
  shape.moveTo(x + radius, z)
  shape.lineTo(x + width - radius, z)
  shape.quadraticCurveTo(x + width, z, x + width, z + radius)
  shape.lineTo(x + width, z + depth - radius)
  shape.quadraticCurveTo(x + width, z + depth, x + width - radius, z + depth)
  shape.lineTo(x + radius, z + depth)
  shape.quadraticCurveTo(x, z + depth, x, z + depth - radius)
  shape.lineTo(x, z + radius)
  shape.quadraticCurveTo(x, z, x + radius, z)
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: .035, bevelThickness: .035, curveSegments: 5 })
  geometry.center()
  geometry.rotateX(-Math.PI / 2)
  return geometry
}

function Slab({ width, depth, height, y, color, radius = .18 }) {
  const geometry = useMemo(() => roundedSlab(width, depth, height, radius), [width, depth, height, radius])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} position={[0, y, 0]} receiveShadow castShadow><meshStandardMaterial color={color} roughness={.96} /></mesh>
}

export function Terrain() {
  return (
    <>
      <Slab width={6.6} depth={5.3} height={.54} y={-.53} color="#65523f" />
      <Slab width={6.65} depth={5.35} height={.1} y={-.32} color="#a28754" />
      <Slab width={6.7} depth={5.4} height={.22} y={-.17} color="#a39163" />
      <Slab width={6.76} depth={5.46} height={.12} y={-.01} color="#91a96b" />
      <Box position={[-.3, .07, 0]} size={[.22, .035, 4.95]} color="#c3b991" />
      <Box position={[0, .07, -.08]} size={[6.15, .035, .22]} color="#c3b991" />
      <Box position={[.92, .07, 1.2]} size={[.16, .035, 2.4]} color="#c3b991" />
      <Box position={[-3.0, -.58, 2.67]} size={[.46, .035, .025]} color="#ac8d5f" />
      <Box position={[-1.8, -.68, 2.67]} size={[1.12, .04, .025]} color="#aa8a5e" />
      <Box position={[.9, -.52, 2.67]} size={[.72, .04, .025]} color="#b39a68" />
    </>
  )
}

export function Field({ x, z, width = 2.3, depth = 1.8, color, crop }) {
  const rows = Math.floor(width / .17)
  const mesh = useRef(null)
  useLayoutEffect(() => {
    const object = new THREE.Object3D()
    for (let i = 0; i < rows; i++) {
      object.position.set(x - width / 2 + .11 + i * .17, .155, z)
      object.updateMatrix()
      mesh.current.setMatrixAt(i, object.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate = true
  }, [x, z, rows, width])
  return (
    <>
      <Box position={[x, .08, z]} size={[width, .07, depth]} color={color} />
      <instancedMesh ref={mesh} args={[undefined, undefined, rows]} castShadow receiveShadow>
        <boxGeometry args={[.09, .1, depth - .12]} /><meshStandardMaterial color={crop} roughness={.9} />
      </instancedMesh>
    </>
  )
}

export function Tree({ x, z, scale = 1, alternate }) {
  return (
    <group position={[x, .08, z]} scale={scale}>
      <mesh position={[0, .34, 0]} castShadow><cylinderGeometry args={[.045, .07, .66, 6]} /><meshStandardMaterial color="#8a7050" /></mesh>
      <mesh position={[0, .82, 0]} scale={[.65, 1, .67]} castShadow><icosahedronGeometry args={[.49, 1]} /><meshStandardMaterial color={alternate ? '#b1c87c' : '#719f59'} roughness={1} /></mesh>
      <mesh position={[.1, .63, .07]} scale={[.7, 1, .7]} castShadow><icosahedronGeometry args={[.3, 0]} /><meshStandardMaterial color={alternate ? '#8faa64' : '#537d45'} roughness={1} /></mesh>
    </group>
  )
}

export function Barn() {
  return (
    <group position={[.15, .1, -1.4]}>
      <Box position={[0, .33, 0]} size={[1.05, .66, .92]} color="#eee8cc" />
      <Box position={[-.29, .78, 0]} size={[.69, .09, 1.12]} color="#385b4a" rotation={[0, 0, .52]} />
      <Box position={[.29, .78, 0]} size={[.69, .09, 1.12]} color="#3d6654" rotation={[0, 0, -.52]} />
      <Box position={[0, .26, .467]} size={[.36, .51, .025]} color="#708966" />
      <Box position={[-.34, .42, .475]} size={[.17, .2, .025]} color="#abc7bb" />
      <Box position={[.34, .42, .475]} size={[.17, .2, .025]} color="#abc7bb" />
      <Box position={[.536, .39, -.1]} size={[.025, .23, .3]} color="#abc7bb" />
      <Box position={[0, .04, .76]} size={[.62, .06, .55]} color="#c3b991" />
      <Box position={[.3, .66, -.18]} size={[.38, .025, .6]} color="#263f52" rotation={[0, 0, -.52]} />
    </group>
  )
}

export function Pond() {
  return (
    <group position={[2.2, .08, -1.37]}>
      <mesh rotation-x={-Math.PI / 2} scale={[1, .68, 1]} receiveShadow><circleGeometry args={[.77, 32]} /><meshStandardMaterial color="#b1b287" /></mesh>
      <mesh position={[0, .02, 0]} rotation-x={-Math.PI / 2} scale={[1, .68, 1]}><circleGeometry args={[.67, 32]} /><meshStandardMaterial color="#72b4b0" roughness={.2} metalness={.35} /></mesh>
      {[0, 1, 2].map((n) => <mesh key={n} rotation-x={-Math.PI / 2} position={[-.09, .026 + n * .001, .01]} scale={[1, .68, 1]}><ringGeometry args={[.18 + n * .13, .186 + n * .13, 40]} /><meshBasicMaterial color="#c8e9cd" transparent opacity={.38 - n * .07} /></mesh>)}
      <Box position={[.55, .08, .37]} size={[.34, .08, .55]} color="#9a8b66" />
    </group>
  )
}

export function Fence() {
  return (
    <group>
      {[1.05, 1.55, 2.05, 2.55, 3.04].map((x) => <Box key={x} position={[x, .25, 2.28]} size={[.045, .37, .045]} color="#ddd9b6" />)}
      {[.25, .75, 1.25, 1.75].map((z) => <Box key={z} position={[3.04, .25, z]} size={[.045, .37, .045]} color="#ddd9b6" />)}
      {[.2, .34].map((y) => <group key={y}><Box position={[2.045, y, 2.28]} size={[2, .025, .025]} color="#bec3a3" /><Box position={[3.04, y, 1.15]} size={[.025, .025, 2.28]} color="#bec3a3" /></group>)}
    </group>
  )
}

/** `pin` adds the floating location marker shown while the cow is highlighted. */
export function Cow({ x, z, rotation, index, active, highlighted, pin = false }) {
  const group = useRef(null)
  const time = useRef(index * 1.4)
  useFrame((_, delta) => {
    if (!active) return
    time.current += Math.min(delta, .05)
    group.current.position.x = x + Math.sin(time.current * .25) * .08
    group.current.rotation.y = rotation + Math.sin(time.current * .3) * .18
  })
  return (
    <group ref={group} position={[x, .12, z]} rotation-y={rotation}>
      <Box position={[0, .22, 0]} size={[.2, .2, .36]} color="#ecebd9" />
      <Box position={[0, .29, .24]} size={[.16, .16, .16]} color={index % 2 ? '#40534a' : '#e5dfca'} />
      <Box position={[.02, .325, -.045]} size={[.13, .014, .17]} color="#43544a" />
      {[-.065, .065].flatMap((a) => [-.115, .115].map((b) => <Box key={`${a}-${b}`} position={[a, .07, b]} size={[.035, .14, .04]} color="#746f58" />))}
      <Box position={[0, .27, .15]} size={[.21, .055, .05]} color={highlighted ? LIME : '#92b46b'} />
      {highlighted && <mesh position={[0, .012, 0]} rotation-x={-Math.PI / 2}><ringGeometry args={[.29, .3, 32]} /><meshBasicMaterial color={LIME} transparent opacity={.7} /></mesh>}
      {pin && <CowPin on={highlighted} active={active} index={index} />}
    </group>
  )
}

export function Sensor({ position, highlighted }) {
  return (
    <group position={position}>
      <mesh position={[0, -.2, 0]} castShadow><cylinderGeometry args={[.027, .038, .43, 8]} /><meshStandardMaterial color="#e3e6d1" metalness={.25} roughness={.4} /></mesh>
      <Box position={[0, .025, 0]} size={[.14, .12, .14]} color="#d9e8b3" />
      <mesh position={[0, .096, 0]}><sphereGeometry args={[.044, 12, 8]} /><meshBasicMaterial color={LIME} /></mesh>
      <mesh position={[0, -.44, 0]} rotation-x={-Math.PI / 2}><ringGeometry args={[highlighted ? .35 : .2, highlighted ? .365 : .21, 48]} /><meshBasicMaterial color={LIME} transparent opacity={highlighted ? .9 : .3} depthWrite={false} /></mesh>
    </group>
  )
}

export function Tower({ active, highlighted }) {
  const rings = useRef([])
  const time = useRef(0)
  useFrame((_, delta) => {
    if (!active) return
    time.current += Math.min(delta, .05)
    rings.current.forEach((ring, i) => {
      const phase = (time.current * .35 + i / 3) % 1
      ring.scale.setScalar(.45 + phase * 1.3)
      ring.material.opacity = (1 - phase) * (highlighted ? .8 : .35)
    })
  })
  return (
    <group position={[STATION[0], .1, STATION[2]]}>
      <Box position={[0, .06, 0]} size={[.5, .12, .5]} color="#b0b9a2" />
      <mesh position={[0, .94, 0]} castShadow><cylinderGeometry args={[.038, .06, 1.88, 10]} /><meshStandardMaterial color="#d9e1cc" metalness={.4} roughness={.35} /></mesh>
      <Box position={[.08, .9, .04]} size={[.24, .33, .18]} color="#e8e9cf" />
      <Box position={[-.16, 1.28, .16]} rotation={[-.35, 0, 0]} size={[.58, .035, .37]} color="#385368" />
      <Box position={[-.16, 1.3, .16]} rotation={[-.35, 0, 0]} size={[.016, .016, .35]} color="#94bbb3" />
      <mesh position={[0, 1.93, 0]}><sphereGeometry args={[.075, 16, 12]} /><meshBasicMaterial color={LIME} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} ref={(node) => { rings.current[i] = node }} position={[0, 1.93, 0]} rotation-x={-Math.PI / 2} scale={.6 + i * .35}><ringGeometry args={[.41, .423, 64]} /><meshBasicMaterial color={LIME} transparent opacity={.3 - i * .07} side={THREE.DoubleSide} depthWrite={false} /></mesh>)}
    </group>
  )
}

/** `burst` sends a stream of packets (and a brighter line) instead of a single one. */
export function Signal({ from, index, active, highlighted, burst = false }) {
  const particles = useRef([])
  const time = useRef(index * .7)
  const curve = useMemo(() => new THREE.QuadraticBezierCurve3(new THREE.Vector3(...from), new THREE.Vector3((from[0] + STATION[0]) / 2, 2.7, (from[2] + STATION[2]) / 2), new THREE.Vector3(...STATION)), [from])
  const geometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)), [curve])
  useEffect(() => () => geometry.dispose(), [geometry])
  const count = burst ? 3 : 1
  const place = () => particles.current.forEach((particle, k) => {
    if (particle) curve.getPoint((time.current * (burst ? .4 : .25) + k / count) % 1, particle.position)
  })
  useLayoutEffect(place)
  useFrame((_, delta) => {
    if (!active) return
    time.current += Math.min(delta, .05)
    place()
  })
  return (
    <>
      <line geometry={geometry}><lineBasicMaterial color={LIME} transparent opacity={burst ? .75 : highlighted ? .44 : .08} /></line>
      {Array.from({ length: 3 }, (_, k) => (
        <mesh key={k} ref={(node) => { particles.current[k] = node }} position={from} visible={highlighted && k < count}>
          <sphereGeometry args={[burst ? .055 : .045, 10, 8]} /><meshBasicMaterial color="#e1ffad" />
        </mesh>
      ))}
    </>
  )
}

function Survey({ active, mode }) {
  const ring = useRef(null)
  const time = useRef(0)
  useFrame((_, delta) => {
    if (!active) return
    time.current += Math.min(delta, .05)
    ring.current.rotation.z = time.current * .035
  })
  return (
    <group position={[0, -.95, 0]} rotation-x={-Math.PI / 2}>
      <mesh><ringGeometry args={[4.28, 4.29, 100]} /><meshBasicMaterial color="#b5d491" transparent opacity={.15} side={THREE.DoubleSide} /></mesh>
      <mesh ref={ring}><ringGeometry args={[4.38, 4.4, 90, 1, 0, Math.PI * 1.4]} /><meshBasicMaterial color={LIME} transparent opacity={mode === 'red' ? .55 : .22} side={THREE.DoubleSide} /></mesh>
    </group>
  )
}
