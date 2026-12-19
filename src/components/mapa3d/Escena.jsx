import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { PROVINCIAS } from '../../data/provincias.js'
import { CAMPOS } from '../../data/campos.js'
import { ALTO_PROVINCIA, aMundo, proyectar } from './geo.js'
import Diorama from './Diorama.jsx'

// Mapa 3D de Argentina. Las provincias con campos se elevan al pasar el mouse;
// al elegir un campo la cámara viaja hasta ahí y el campo aparece en 3D arriba de la provincia.

const COLOR = {
  provincia: '#163252',
  provinciaHover: '#1e4570',
  conCampo: '#2F9E6B',
  conCampoHover: '#8ACC2C',
  borde: '#5d7fa3',
  fondo: '#0B1D33',
}

const CON_CAMPO = new Set(CAMPOS.map((c) => c.provincia))
const ALTO_DIORAMA = 1.1
const COLOR_FONDO = new THREE.Color(COLOR.fondo)

export default function Escena(props) {
  const { activo, reducido, movil } = props
  return (
    <Canvas
      frameloop={!activo ? 'never' : reducido ? 'demand' : 'always'}
      dpr={movil ? 1 : [1, 1.5]}
      shadows={!movil}
      gl={{ antialias: !movil, powerPreference: 'high-performance' }}
      camera={{ fov: 32, near: 0.1, far: 300, position: [0, 60, 30] }}
      onPointerMissed={() => props.onHover?.(null)}
    >
      <color attach="background" args={[COLOR.fondo]} />
      <fog attach="fog" args={[COLOR.fondo, 50, 120]} />
      <Contenido {...props} reducido={reducido} />
      <VigilarContexto onFallo={props.onFallo} />
    </Canvas>
  )
}

function VigilarContexto({ onFallo }) {
  const { gl } = useThree()
  useEffect(() => {
    const canvas = gl.domElement
    const perdido = (event) => {
      event.preventDefault()
      onFallo?.()
    }
    canvas.addEventListener('webglcontextlost', perdido)
    return () => canvas.removeEventListener('webglcontextlost', perdido)
  }, [gl, onFallo])
  return null
}

function Contenido({ elegido, onElegir, onHover, reducido, movil, etiquetas, activo }) {
  const elevaciones = useRef({}) // cuánto está levantada cada provincia (lo leen los marcadores)
  const hoverRef = useRef(null)
  const campoElegido = CAMPOS.find((c) => c.id === elegido) ?? null

  return (
    <>
      <hemisphereLight args={['#dfe8f5', '#0B1D33', 0.9]} />
      <directionalLight position={[10, 25, 12]} intensity={2} />
      <directionalLight position={[-12, 10, -8]} intensity={0.6} color="#9fc6e8" />

      <gridHelper args={[140, 70, '#16314f', '#122a45']} position={[0, -0.02, 0]} />

      <group rotation-x={-Math.PI / 2}>
        {PROVINCIAS.map((p) => (
          <Provincia
            key={p.id}
            prov={p}
            conCampo={CON_CAMPO.has(p.id)}
            elegida={campoElegido?.provincia === p.id}
            atenuada={Boolean(campoElegido) && campoElegido.provincia !== p.id}
            elevaciones={elevaciones}
            hoverRef={hoverRef}
            reducido={reducido}
            movil={movil}
            onHover={onHover}
            onElegir={onElegir}
          />
        ))}
      </group>

      {CAMPOS.map((c) => (
        <Marcador key={c.id} campo={c} elevaciones={elevaciones} oculto={Boolean(campoElegido)} reducido={reducido} onElegir={onElegir} />
      ))}

      {CAMPOS.map((c) => {
        const [x, , z] = aMundo(proyectar(c.lonLat))
        return (
          <Diorama
            key={c.id}
            campo={c}
            abierto={elegido === c.id}
            reducido={reducido}
            movil={movil}
            posicion={[x, ALTO_PROVINCIA + ALTO_DIORAMA, z]}
          />
        )
      })}

      <Camara campo={campoElegido} reducido={reducido} movil={movil} activo={activo} />
      <Etiquetas etiquetas={etiquetas} elevaciones={elevaciones} oculto={Boolean(campoElegido)} />
    </>
  )
}

function Provincia({ prov, conCampo, elegida, atenuada, elevaciones, hoverRef, reducido, movil, onHover, onElegir }) {
  const { invalidate } = useThree()
  const grupo = useRef(null)
  const material = useRef(null)
  const hover = useRef(false)

  const { geometria, bordes } = useMemo(() => {
    const formas = prov.poligonos.map(([exterior, ...agujeros]) => {
      const forma = new THREE.Shape(exterior.map(([x, y]) => new THREE.Vector2(x, y)))
      forma.holes = agujeros.map((a) => new THREE.Path(a.map(([x, y]) => new THREE.Vector2(x, y))))
      return forma
    })
    const geometria = new THREE.ExtrudeGeometry(formas, { depth: ALTO_PROVINCIA, bevelEnabled: false, curveSegments: 1 })
    const puntos = []
    prov.poligonos.forEach(([exterior]) => {
      for (let i = 0; i < exterior.length - 1; i++) {
        puntos.push(exterior[i][0], exterior[i][1], ALTO_PROVINCIA + 0.002, exterior[i + 1][0], exterior[i + 1][1], ALTO_PROVINCIA + 0.002)
      }
    })
    return { geometria, bordes: new Float32Array(puntos) }
  }, [prov])

  useEffect(() => () => geometria.dispose(), [geometria])

  const colorBase = useMemo(() => new THREE.Color(), [])
  useFrame((_, d) => {
    const dt = Math.min(d, 0.1)
    const lev = hover.current ? (conCampo ? 0.7 : 0.15) : elegida ? 0.35 : 0
    const g = grupo.current
    if (!g) return
    g.position.z = reducido ? lev : THREE.MathUtils.damp(g.position.z, lev, 8, dt)
    elevaciones.current[prov.id] = g.position.z
    colorBase.set(
      conCampo ? (hover.current || elegida ? COLOR.conCampoHover : COLOR.conCampo) : hover.current ? COLOR.provinciaHover : COLOR.provincia,
    )
    if (atenuada) colorBase.lerp(COLOR_FONDO, 0.45)
    material.current.color.lerp(colorBase, reducido ? 1 : 1 - Math.exp(-10 * dt))
  })

  const entrar = (e) => {
    e.stopPropagation()
    if (hoverRef.current && hoverRef.current !== hover) hoverRef.current.current = false
    hover.current = true
    hoverRef.current = hover
    invalidate()
    onHover?.({ id: prov.id, nombre: prov.nombre, x: e.nativeEvent.clientX, y: e.nativeEvent.clientY })
    document.body.style.cursor = conCampo ? 'pointer' : 'default'
  }
  const salir = () => {
    hover.current = false
    invalidate()
    onHover?.(null)
    document.body.style.cursor = ''
  }

  return (
    <group ref={grupo}>
      <mesh
        geometry={geometria}
        onPointerOver={movil ? undefined : entrar}
        onPointerMove={movil ? undefined : (e) => onHover?.({ id: prov.id, nombre: prov.nombre, x: e.nativeEvent.clientX, y: e.nativeEvent.clientY })}
        onPointerOut={movil ? undefined : salir}
        onClick={(e) => {
          e.stopPropagation()
          const campo = CAMPOS.find((c) => c.provincia === prov.id)
          if (campo) onElegir(campo.id)
          else if (movil) onHover?.({ id: prov.id, nombre: prov.nombre, x: e.nativeEvent.clientX, y: e.nativeEvent.clientY })
        }}
      >
        <meshStandardMaterial ref={material} color={COLOR.provincia} roughness={0.75} metalness={0.05} />
      </mesh>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[bordes, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={conCampo ? '#CCF46D' : COLOR.borde} transparent opacity={conCampo ? 0.7 : 0.35} />
      </lineSegments>
    </group>
  )
}

function Marcador({ campo, elevaciones, oculto, reducido, onElegir }) {
  const grupo = useRef(null)
  const anillo = useRef(null)
  const t = useRef(0)
  const [x, , z] = aMundo(proyectar(campo.lonLat))
  const alerta = campo.alertas.length > 0
  useFrame((_, d) => {
    t.current += d
    const g = grupo.current
    if (!g) return
    const lev = elevaciones.current[campo.provincia] ?? 0
    g.position.set(x, ALTO_PROVINCIA + lev, z)
    const objetivo = oculto ? 0.001 : 1
    const e = reducido ? objetivo : THREE.MathUtils.damp(g.scale.x, objetivo, 8, Math.min(d, 0.1))
    g.scale.setScalar(e)
    g.visible = e > 0.01
    if (anillo.current && !reducido) {
      const k = (t.current % 1.8) / 1.8
      anillo.current.scale.setScalar(0.4 + k * 1.8)
      anillo.current.material.opacity = 0.8 * (1 - k)
    }
  })
  return (
    <group
      ref={grupo}
      onClick={(e) => {
        e.stopPropagation()
        onElegir(campo.id)
      }}
    >
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.9, 10]} />
        <meshStandardMaterial color="#F0F2E8" />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <boxGeometry args={[0.34, 0.34, 0.34]} />
        <meshStandardMaterial color={alerta ? '#E8833A' : '#CCF46D'} emissive={alerta ? '#E8833A' : '#CCF46D'} emissiveIntensity={0.5} />
      </mesh>
      <mesh ref={anillo} position={[0, 0.02, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.4, 0.5, 40]} />
        <meshBasicMaterial color={alerta ? '#E8833A' : '#CCF46D'} transparent depthWrite={false} />
      </mesh>
    </group>
  )
}

// Cámara: vista del país (con un leve paralaje del mouse) o viaje hasta el campo elegido
function Camara({ campo, reducido, movil, activo }) {
  const { camera, size } = useThree()
  const mira = useRef(new THREE.Vector3())
  const mouse = useRef({ x: 0, y: 0 })
  const destino = useMemo(() => ({ pos: new THREE.Vector3(), mira: new THREE.Vector3() }), [])
  const primera = useRef(true)

  useEffect(() => {
    if (movil || reducido || !activo) return
    const mover = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', mover, { passive: true })
    return () => window.removeEventListener('pointermove', mover)
  }, [movil, reducido, activo])

  useFrame((_, d) => {
    const dt = Math.min(d, 0.1)
    const angosto = size.width < 900
    if (campo) {
      const [x, , z] = aMundo(proyectar(campo.lonLat))
      const y = ALTO_PROVINCIA + ALTO_DIORAMA
      // en escritorio el campo queda a la izquierda del panel
      const corrimiento = angosto ? 0 : 1.7
      destino.mira.set(x + corrimiento, y, z + (angosto ? 0.6 : 0))
      destino.pos.set(x + corrimiento + 2.4, y + (angosto ? 6.5 : 4.6), z + (angosto ? 8.2 : 6.6))
    } else {
      // país entero: en escritorio el mapa queda a la derecha del texto
      const cx = angosto ? 0.4 : -8
      destino.mira.set(cx, 0, angosto ? 0.5 : 2.2)
      if (angosto) destino.pos.set(cx, 52, 26)
      else destino.pos.set(cx + mouse.current.x * 1.5, 56 - mouse.current.y * 1.2, 31)
    }
    if (reducido || primera.current) {
      camera.position.copy(destino.pos)
      mira.current.copy(destino.mira)
      primera.current = false
    } else {
      const vel = campo ? 2.2 : 2.6
      camera.position.x = THREE.MathUtils.damp(camera.position.x, destino.pos.x, vel, dt)
      camera.position.y = THREE.MathUtils.damp(camera.position.y, destino.pos.y, vel, dt)
      camera.position.z = THREE.MathUtils.damp(camera.position.z, destino.pos.z, vel, dt)
      mira.current.x = THREE.MathUtils.damp(mira.current.x, destino.mira.x, vel * 1.3, dt)
      mira.current.y = THREE.MathUtils.damp(mira.current.y, destino.mira.y, vel * 1.3, dt)
      mira.current.z = THREE.MathUtils.damp(mira.current.z, destino.mira.z, vel * 1.3, dt)
    }
    camera.lookAt(mira.current)
    camera.updateMatrixWorld()
  })
  return null
}

// Etiquetas HTML pegadas a los marcadores (se mueven proyectando su posición en pantalla)
function Etiquetas({ etiquetas, elevaciones, oculto }) {
  const { camera, size } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    CAMPOS.forEach((c) => {
      const el = etiquetas.current?.[c.id]
      if (!el) return
      const [x, , z] = aMundo(proyectar(c.lonLat))
      v.set(x, ALTO_PROVINCIA + (elevaciones.current[c.provincia] ?? 0) + 1.25, z).project(camera)
      const sx = ((v.x + 1) / 2) * size.width
      const sy = ((1 - v.y) / 2) * size.height
      el.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -100%)`
      el.style.opacity = oculto ? 0 : 1
    })
  })
  return null
}
