import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { LIME, PADDOCK, SENSORS, SOIL_FIELDS, STATION, WATER } from './constants.js'

/**
 * Smoothly fades a value toward 1 (on) or 0 (off). While the scene is not
 * animating (paused or reduced motion) it snaps, so a static frame is still right.
 */
export function useFade(on, speed = 4) {
  const value = useRef(on ? 1 : 0)
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => { invalidate() }, [on, invalidate])
  return (dt, active) => {
    const target = on ? 1 : 0
    value.current = active ? THREE.MathUtils.damp(value.current, target, speed, dt) : target
    return value.current
  }
}

const basic = (color, opacity = 0) => ({ color, transparent: true, opacity, depthWrite: false })

/* ---------- Suelo: fields scanned, moisture rising into the probes, soil cross-section ---------- */

const DROPS = 6
const SOIL_SENSORS = SENSORS.slice(0, 2)

export function SoilFocus({ on, active }) {
  const fade = useFade(on)
  const root = useRef(null)
  const fills = useRef([])
  const scans = useRef([])
  const drops = useRef([])
  const probe = useRef(null)
  const layer = useRef(null)
  const time = useRef(.4)
  const frameMaterial = useMemo(() => new THREE.MeshBasicMaterial(basic(LIME)), [])
  useEffect(() => () => frameMaterial.dispose(), [frameMaterial])

  useFrame((_, delta) => {
    const dt = Math.min(delta, .05)
    const f = fade(dt, active)
    root.current.visible = f > .01
    if (!root.current.visible) return
    if (active) time.current += dt
    const t = time.current
    frameMaterial.opacity = f * .95
    fills.current.forEach((mesh, i) => { mesh.material.opacity = f * (.2 + Math.sin(t * 1.8 + i * 1.3) * .07) })
    scans.current.forEach((mesh, i) => {
      const [x, , width] = SOIL_FIELDS[i]
      const p = (t * .3 + i * .5) % 1
      mesh.position.x = x - width / 2 + .05 + p * (width - .1)
      mesh.material.opacity = f * .7 * Math.sin(p * Math.PI)
    })
    drops.current.forEach((mesh, k) => {
      const sensor = SOIL_SENSORS[Math.floor(k / DROPS)]
      const n = k % DROPS
      const p = (t * .5 + n / DROPS) % 1
      const angle = n / DROPS * Math.PI * 2 + .4
      const radius = .42 * (1 - p)
      mesh.position.set(sensor[0] + Math.cos(angle) * radius, .14 + p * .5, sensor[2] + Math.sin(angle) * radius)
      mesh.material.opacity = f * Math.sin(p * Math.PI)
    })
    const pulse = .5 + Math.sin(t * 3) * .5
    probe.current.scale.setScalar(1 + pulse * .35)
    probe.current.material.opacity = f
    layer.current.material.opacity = f * (.32 + pulse * .2)
  })

  return (
    <group ref={root} visible={on}>
      {SOIL_FIELDS.map(([x, z, width, depth], i) => (
        <group key={i}>
          <mesh ref={(node) => { fills.current[i] = node }} position={[x, .214, z]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[width, depth]} /><meshBasicMaterial {...basic(LIME)} />
          </mesh>
          <Frame x={x} z={z} width={width + .08} depth={depth + .08} y={.13} material={frameMaterial} />
          <mesh ref={(node) => { scans.current[i] = node }} position={[x, .3, z]}>
            <boxGeometry args={[.04, .28, depth - .06]} /><meshBasicMaterial {...basic('#f2ffd1')} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: DROPS * SOIL_SENSORS.length }, (_, k) => (
        <mesh key={k} ref={(node) => { drops.current[k] = node }}>
          <sphereGeometry args={[.034, 10, 8]} /><meshBasicMaterial {...basic(WATER)} />
        </mesh>
      ))}
      {/* Cross-section on the front face: the probe of the front field reaching the moist layer. */}
      <group position={[SOIL_SENSORS[1][0], 0, 2.745]}>
        <mesh position={[0, -.2, 0]}><boxGeometry args={[.035, .42, .01]} /><meshBasicMaterial color={LIME} /></mesh>
        <mesh ref={layer} position={[-.05, -.3, -.004]}><boxGeometry args={[2.1, .1, .01]} /><meshBasicMaterial {...basic(WATER)} /></mesh>
        <mesh ref={probe} position={[0, -.3, .01]}><sphereGeometry args={[.05, 12, 10]} /><meshBasicMaterial {...basic('#f2ffd1', 1)} /></mesh>
      </group>
    </group>
  )
}

/** Thin outline around a field; its parent drives the opacity through `material`. */
function Frame({ x, z, width, depth, y, material, thickness = .03 }) {
  const sides = [[0, -depth / 2, width, thickness], [0, depth / 2, width, thickness], [-width / 2, 0, thickness, depth], [width / 2, 0, thickness, depth]]
  return (
    <group position={[x, y, z]}>
      {sides.map(([dx, dz, w, d], i) => <mesh key={i} position={[dx, 0, dz]} material={material}><boxGeometry args={[w, .02, d]} /></mesh>)}
    </group>
  )
}

/* ---------- Rodeo: a live geofence marching around the paddock ---------- */

const DASHES = 40

/** Puts `object` at fraction p (0..1) of the paddock perimeter, aligned with its side. */
function placeOnPerimeter(p, object) {
  const [x0, x1, z0, z1] = PADDOCK
  const w = x1 - x0, d = z1 - z0
  let s = p * 2 * (w + d)
  const sides = [[w, (k) => [x0 + k, z0]], [d, (k) => [x1, z0 + k]], [w, (k) => [x1 - k, z1]], [d, (k) => [x0, z1 - k]]]
  for (let i = 0; i < sides.length; i++) {
    const [length, at] = sides[i]
    if (s <= length || i === sides.length - 1) {
      const [x, z] = at(Math.min(s, length))
      object.position.set(x, .16, z)
      object.rotation.set(0, i % 2 ? Math.PI / 2 : 0, 0)
      return
    }
    s -= length
  }
}

export function HerdFocus({ on, active }) {
  const fade = useFade(on)
  const root = useRef(null)
  const dashes = useRef(null)
  const fill = useRef(null)
  const time = useRef(0)
  const helper = useRef(new THREE.Object3D())
  const wallMaterial = useMemo(() => new THREE.MeshBasicMaterial({ ...basic(LIME), side: THREE.DoubleSide }), [])
  useEffect(() => () => wallMaterial.dispose(), [wallMaterial])

  const place = () => {
    const object = helper.current
    for (let i = 0; i < DASHES; i++) {
      placeOnPerimeter((i / DASHES + time.current * .025) % 1, object)
      object.updateMatrix()
      dashes.current.setMatrixAt(i, object.matrix)
    }
    dashes.current.instanceMatrix.needsUpdate = true
  }
  useLayoutEffect(place, [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, .05)
    const f = fade(dt, active)
    root.current.visible = f > .01
    if (!root.current.visible) return
    if (active) {
      time.current += dt
      place()
    }
    const pulse = Math.sin(time.current * 1.6)
    dashes.current.material.opacity = f
    fill.current.material.opacity = f * (.24 + pulse * .07)
    wallMaterial.opacity = f * (.3 + pulse * .08)
  })

  const [x0, x1, z0, z1] = PADDOCK
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0
  const walls = [[cx, z0, w, 0], [cx, z1, w, 0], [x0, cz, d, Math.PI / 2], [x1, cz, d, Math.PI / 2]]
  return (
    <group ref={root} visible={on}>
      <mesh ref={fill} position={[cx, .128, cz]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[w, d]} /><meshBasicMaterial {...basic('#ecffc0')} />
      </mesh>
      {/* Geofence curtain: a soft glowing wall around the paddock. */}
      {walls.map(([x, z, length, rotation], i) => (
        <mesh key={i} position={[x, .3, z]} rotation-y={rotation} material={wallMaterial}><planeGeometry args={[length, .36]} /></mesh>
      ))}
      <instancedMesh ref={dashes} args={[undefined, undefined, DASHES]}>
        <boxGeometry args={[.15, .045, .06]} /><meshBasicMaterial {...basic('#efffc4')} />
      </instancedMesh>
    </group>
  )
}

/** Location pin that floats above a cow while the herd view is selected. */
export function CowPin({ on, active, index }) {
  const fade = useFade(on, 5)
  const pin = useRef(null)
  const ring = useRef(null)
  const time = useRef(index * .9)
  useFrame((_, delta) => {
    const dt = Math.min(delta, .05)
    const f = fade(dt, active)
    pin.current.visible = ring.current.visible = f > .01
    if (!pin.current.visible) return
    if (active) time.current += dt
    const t = time.current
    pin.current.position.y = .72 + Math.sin(t * 2.2) * .05
    pin.current.scale.setScalar(f * 1.5)
    const phase = (t * .6) % 1
    ring.current.scale.setScalar(1 + phase * .9)
    ring.current.material.opacity = f * (1 - phase) * .9
  })
  return (
    <>
      <group ref={pin} visible={on}>
        <mesh position={[0, .09, 0]}><sphereGeometry args={[.07, 14, 10]} /><meshBasicMaterial color={LIME} /></mesh>
        <mesh position={[0, .09, 0]}><sphereGeometry args={[.03, 10, 8]} /><meshBasicMaterial color="#17322c" /></mesh>
        <mesh rotation-x={Math.PI}><coneGeometry args={[.055, .12, 12]} /><meshBasicMaterial color={LIME} /></mesh>
      </group>
      <mesh ref={ring} position={[0, .015, 0]} rotation-x={-Math.PI / 2} visible={on}>
        <ringGeometry args={[.28, .31, 36]} /><meshBasicMaterial {...basic(LIME)} />
      </mesh>
    </>
  )
}

/* ---------- Conexión: uplink from the station to the farmer's phone ---------- */

const UPLINK = 3

export function NetFocus({ on, active }) {
  const fade = useFade(on)
  const root = useRef(null)
  const beam = useRef(null)
  const phone = useRef(null)
  const screen = useRef(null)
  const packets = useRef([])
  const time = useRef(0)
  const top = 3.25

  useFrame((_, delta) => {
    const dt = Math.min(delta, .05)
    const f = fade(dt, active)
    root.current.visible = f > .01
    if (!root.current.visible) return
    if (active) time.current += dt
    const t = time.current
    beam.current.material.opacity = f * .55
    phone.current.position.y = top + .22 + Math.sin(t * 1.5) * .04
    phone.current.scale.setScalar(.6 + f * .4)
    packets.current.forEach((mesh, i) => {
      const p = (t * .55 + i / UPLINK) % 1
      mesh.position.y = STATION[1] + .1 + p * (top - STATION[1])
      mesh.material.opacity = f * Math.sin(p * Math.PI)
    })
    // The phone screen flashes as each packet arrives.
    const arrival = Math.max(...packets.current.map((mesh) => mesh.position.y)) / top
    screen.current.material.opacity = f * (.55 + Math.max(0, arrival - .9) * 4.5)
  })

  return (
    <group ref={root} visible={on} position={[STATION[0], 0, STATION[2]]}>
      <mesh ref={beam} position={[0, (STATION[1] + top) / 2 + .05, 0]}>
        <cylinderGeometry args={[.012, .012, top - STATION[1], 6]} /><meshBasicMaterial {...basic(LIME)} />
      </mesh>
      {Array.from({ length: UPLINK }, (_, i) => (
        <mesh key={i} ref={(node) => { packets.current[i] = node }}>
          <sphereGeometry args={[.05, 10, 8]} /><meshBasicMaterial {...basic('#e8ffbf')} />
        </mesh>
      ))}
      <group ref={phone} rotation-y={Math.atan2(8, 9)}>
        <mesh><boxGeometry args={[.24, .42, .04]} /><meshBasicMaterial color="#17322c" /></mesh>
        <mesh ref={screen} position={[0, .01, .021]}><planeGeometry args={[.19, .33]} /><meshBasicMaterial {...basic(LIME)} /></mesh>
      </group>
    </group>
  )
}
