import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

// El campo en 3D que aparece sobre la provincia: lotes, estacas, potrero con ganado,
// la estación y los datos viajando por radio hasta ella.

const C = {
  base: '#0e2440',
  borde: '#8ACC2C',
  ok: '#2F9E6B',
  alerta: '#E8833A',
  potrero: '#16392f',
  lima: '#CCF46D',
  hueso: '#F0F2E8',
  mastil: '#9fb3c8',
}

const LADO = 4 // lado de la plataforma
const UTIL = 3.4 // espacio para los lotes

const azar = (semilla) => {
  let s = semilla
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

export default function Diorama({ campo, abierto, reducido, posicion }) {
  const grupo = useRef(null)
  const escala = useRef(0)
  const reloj = useRef(0)
  const bordesPlataforma = useMemo(() => {
    const caja = new THREE.BoxGeometry(LADO, 0.001, LADO)
    const bordes = new THREE.EdgesGeometry(caja)
    caja.dispose()
    return bordes
  }, [])
  useEffect(() => () => bordesPlataforma.dispose(), [bordesPlataforma])

  // Lotes del 2D normalizados a la plataforma
  const { lotes, potrero, estacas } = useMemo(() => {
    const W = Math.max(...campo.lotes.map(([x, , w]) => x + w))
    const H = Math.max(...campo.lotes.map(([, y, , h]) => y + h))
    const s = UTIL / Math.max(W, H)
    const ox = (-W * s) / 2
    const oz = (-H * s) / 2
    const lotes = campo.lotes.map(([x, y, w, h, estado], i) => ({
      i,
      estado,
      cx: ox + (x + w / 2) * s,
      cz: oz + (y + h / 2) * s,
      w: w * s - 0.02,
      h: h * s - 0.02,
      humedad: campo.humedad?.[i] ?? null,
    }))
    return {
      lotes,
      potrero: lotes.find((l) => l.estado === 'potrero') ?? null,
      estacas: lotes.filter((l) => l.estado !== 'potrero'),
    }
  }, [campo])

  const estacion = useMemo(() => new THREE.Vector3(LADO / 2 - 0.3, 1.35, -LADO / 2 + 0.3), [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    reloj.current += dt
    const objetivo = abierto ? 1 : 0
    escala.current = reducido ? objetivo : THREE.MathUtils.damp(escala.current, objetivo, abierto ? 4 : 7, dt)
    const g = grupo.current
    if (!g) return
    const e = escala.current
    g.visible = e > 0.01
    g.scale.setScalar(Math.max(0.001, e))
    g.position.set(posicion[0], posicion[1] + (1 - e) * -0.6, posicion[2])
  })

  return (
    <group ref={grupo} visible={false}>
      {/* Plataforma */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[LADO, 0.16, LADO]} />
        <meshStandardMaterial color={C.base} roughness={0.8} />
      </mesh>
      <lineSegments position={[0, 0.081, 0]} geometry={bordesPlataforma}>
        <lineBasicMaterial color={C.borde} transparent opacity={0.5} />
      </lineSegments>

      {/* Lotes */}
      {lotes.map((l) => (
        <mesh key={l.i} position={[l.cx, 0.12, l.cz]}>
          <boxGeometry args={[l.w, 0.08, l.h]} />
          <meshStandardMaterial
            color={l.estado === 'alerta' ? C.alerta : l.estado === 'potrero' ? C.potrero : C.ok}
            roughness={0.7}
          />
        </mesh>
      ))}

      {potrero && <Potrero lote={potrero} reducido={reducido} estacion={estacion} />}
      {estacas.map((l, i) => (
        <Estaca key={l.i} lote={l} indice={i} reducido={reducido} estacion={estacion} />
      ))}
      <Estacion posicion={estacion} reducido={reducido} />
    </group>
  )
}

function Anillo({ color, demora = 0, reducido, radio = 0.18, y = 0 }) {
  const ref = useRef(null)
  const t = useRef(demora)
  useFrame((_, d) => {
    if (!ref.current) return
    if (reducido) {
      ref.current.visible = false
      return
    }
    ref.current.visible = true
    t.current = (t.current + d) % 2
    const k = t.current / 2
    ref.current.scale.setScalar(0.3 + k * 1.6)
    ref.current.material.opacity = 0.7 * (1 - k)
  })
  return (
    <mesh ref={ref} position={[0, y, 0]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[radio * 0.82, radio, 32]} />
      <meshBasicMaterial color={color} transparent depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

// Paquete de datos que viaja por radio desde un equipo hasta la estación
function Paquete({ desde, hasta, demora = 0, periodo = 2.6, reducido, color = C.lima }) {
  const ref = useRef(null)
  const t = useRef(-demora)
  const curva = useMemo(() => new THREE.Vector3(), [])
  useFrame((_, d) => {
    const el = ref.current
    if (!el) return
    if (reducido) {
      el.visible = false
      return
    }
    t.current += d
    const fase = ((t.current % periodo) + periodo) % periodo
    const k = fase / 0.9
    el.visible = t.current > 0 && k <= 1
    if (!el.visible) return
    const a = typeof desde === 'function' ? desde() : desde
    // arco: sube y baja hacia la estación
    curva.lerpVectors(a, hasta, k)
    curva.y += Math.sin(k * Math.PI) * 0.5
    el.position.copy(curva)
  })
  return (
    <mesh ref={ref} visible={false}>
      <sphereGeometry args={[0.045, 12, 10]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

function Estaca({ lote, indice, reducido, estacion }) {
  const baja = lote.humedad != null && lote.humedad < 22
  const color = baja ? C.alerta : C.lima
  const punta = useMemo(() => new THREE.Vector3(lote.cx, 0.62, lote.cz), [lote])
  return (
    <>
      <group position={[lote.cx, 0.16, lote.cz]}>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.4, 12]} />
          <meshStandardMaterial color="#8ACC2C" />
        </mesh>
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[0.12, 0.09, 0.12]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
        </mesh>
        <Anillo color={color} demora={indice * 0.5} reducido={reducido} y={0.01} radio={0.22} />
      </group>
      <Paquete desde={punta} hasta={estacion} demora={0.4 + indice * 0.55} reducido={reducido} color={color} />
    </>
  )
}

function Estacion({ posicion, reducido }) {
  return (
    <group position={[posicion.x, 0.08, posicion.z]}>
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.035, 0.05, 1.2, 12]} />
        <meshStandardMaterial color={C.mastil} metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.22, 0.26, 0.16]} />
        <meshStandardMaterial color={C.hueso} />
      </mesh>
      <mesh position={[0, 1.27, 0]}>
        <sphereGeometry args={[0.07, 16, 12]} />
        <meshStandardMaterial color={C.lima} emissive={C.lima} emissiveIntensity={1} />
      </mesh>
      <group position={[0, 1.27, 0]} rotation-x={Math.PI / 2}>
        <Anillo color={C.lima} reducido={reducido} radio={0.25} />
        <Anillo color={C.lima} demora={1} reducido={reducido} radio={0.25} />
      </group>
    </group>
  )
}

const VACA_AFUERA = 0 // índice de la vaca 214

function Potrero({ lote, reducido, estacion }) {
  const N = 12
  const minX = lote.cx - lote.w / 2 + 0.1
  const maxX = lote.cx + lote.w / 2 - 0.1
  const minZ = lote.cz - lote.h / 2 + 0.1
  const maxZ = lote.cz + lote.h / 2 - 0.1
  const vacas = useRef([])
  const estado = useMemo(() => {
    const r = azar(11)
    return Array.from({ length: N }, () => {
      const x = minX + r() * (maxX - minX)
      const z = minZ + r() * (maxZ - minZ)
      return { x, z, tx: x, tz: z, espera: r() * 2, rumbo: r() * Math.PI * 2, r }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lote])
  const reloj = useRef(0)
  const materialAfuera = useRef(null)

  // Cerca: postes y alambre
  const postes = useMemo(() => {
    const p = []
    const paso = 0.32
    for (let x = lote.cx - lote.w / 2; x <= lote.cx + lote.w / 2 + 0.001; x += paso) {
      p.push([x, lote.cz - lote.h / 2], [x, lote.cz + lote.h / 2])
    }
    for (let z = lote.cz - lote.h / 2 + paso; z < lote.cz + lote.h / 2; z += paso) {
      p.push([lote.cx - lote.w / 2, z], [lote.cx + lote.w / 2, z])
    }
    return p
  }, [lote])
  const alambre = useMemo(() => {
    const x0 = lote.cx - lote.w / 2
    const x1 = lote.cx + lote.w / 2
    const z0 = lote.cz - lote.h / 2
    const z1 = lote.cz + lote.h / 2
    const y = 0.3
    return new Float32Array([x0, y, z0, x1, y, z0, x1, y, z0, x1, y, z1, x1, y, z1, x0, y, z1, x0, y, z1, x0, y, z0])
  }, [lote])

  useFrame((_, d) => {
    const dt = Math.min(d, 0.1)
    reloj.current += dt
    const t = reloj.current
    estado.forEach((v, i) => {
      const el = vacas.current[i]
      if (!el) return
      if (i === VACA_AFUERA) {
        // Ciclo de 12 s: pasta adentro, sale por el norte, queda afuera (alerta) y vuelve
        const c = t % 12
        const borde = minZ - 0.1
        const afuera = minZ - 0.55
        let z = v.z
        if (reducido) z = afuera
        else if (c < 4) z = THREE.MathUtils.lerp(v.z, minZ + 0.2, c / 4)
        else if (c < 6) z = THREE.MathUtils.lerp(minZ + 0.2, afuera, (c - 4) / 2)
        else if (c < 9) z = afuera
        else z = THREE.MathUtils.lerp(afuera, v.z, (c - 9) / 3)
        el.position.set(v.x, 0.2, z)
        el.rotation.y = c >= 9 ? 0 : Math.PI
        const fuera = z < borde
        if (materialAfuera.current) materialAfuera.current.color.set(fuera ? C.alerta : C.hueso)
        el.userData.fuera = fuera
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
          const vel = 0.12 * dt
          v.x += (dx / dist) * Math.min(vel, dist)
          v.z += (dz / dist) * Math.min(vel, dist)
          v.rumbo = Math.atan2(dx, dz)
        }
      }
      el.position.set(v.x, 0.2, v.z)
      el.rotation.y = v.rumbo
    })
  })

  const posVaca = (i) => () => {
    const el = vacas.current[i]
    return el ? el.position.clone().setY(0.3) : new THREE.Vector3()
  }

  return (
    <>
      {postes.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.22, z]}>
          <cylinderGeometry args={[0.012, 0.012, 0.16, 6]} />
          <meshStandardMaterial color={C.borde} />
        </mesh>
      ))}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[alambre, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={C.borde} />
      </lineSegments>

      {estado.map((_, i) => (
        <group
          key={i}
          ref={(el) => {
            vacas.current[i] = el
          }}
        >
          <mesh rotation-x={Math.PI / 2}>
            <capsuleGeometry args={[0.05, 0.1, 4, 8]} />
            {i === VACA_AFUERA ? (
              <meshStandardMaterial ref={materialAfuera} color={C.hueso} />
            ) : (
              <meshStandardMaterial color={C.hueso} />
            )}
          </mesh>
          <mesh position={[0, 0.03, 0.1]}>
            <sphereGeometry args={[0.04, 10, 8]} />
            <meshStandardMaterial color={i === VACA_AFUERA ? C.alerta : '#d9dccd'} />
          </mesh>
          {/* collar */}
          <mesh position={[0, 0.02, 0.07]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.04, 0.012, 6, 12]} />
            <meshStandardMaterial color={C.lima} emissive={C.lima} emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}
      {[1, 4, 7].map((i, k) => (
        <Paquete key={i} desde={posVaca(i)} hasta={estacion} demora={1 + k * 0.8} periodo={3.2} reducido={reducido} />
      ))}
      <Paquete desde={posVaca(VACA_AFUERA)} hasta={estacion} demora={0.2} periodo={1.6} reducido={reducido} color={C.alerta} />
    </>
  )
}
