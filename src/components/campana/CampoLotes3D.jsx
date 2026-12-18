import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { LAYOUT } from './layout.js'

const OSCURO = '#183b32'
const LIMA = '#c9f66b'

/** Interactive model of the farm: one block per lote, look depends on its state. */
export default function CampoLotes3D({ lotes, seleccionado, onSeleccionar, hover, onHover, reducido, onContextLost }) {
  return (
    <Canvas
      orthographic
      flat
      frameloop="demand"
      camera={{ position: [6.2, 8, 8.6], zoom: 60, near: .1, far: 60 }}
      dpr={[1, 1.75]}
      shadows={{ type: THREE.PCFSoftShadowMap }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      onPointerMissed={() => onHover(null)}
    >
      <Escena lotes={lotes} seleccionado={seleccionado} onSeleccionar={onSeleccionar} hover={hover} onHover={onHover} reducido={reducido} onContextLost={onContextLost} />
    </Canvas>
  )
}

function Escena({ lotes, seleccionado, onSeleccionar, hover, onHover, reducido, onContextLost }) {
  const { camera, size, gl, invalidate } = useThree()

  useLayoutEffect(() => {
    camera.zoom = Math.min(size.width / 9.3, size.height / 6.1)
    camera.lookAt(0, -.4, 0)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, size.width, size.height, invalidate])

  useEffect(() => {
    const perdido = (event) => { event.preventDefault(); onContextLost() }
    gl.domElement.addEventListener('webglcontextlost', perdido)
    return () => gl.domElement.removeEventListener('webglcontextlost', perdido)
  }, [gl, onContextLost])

  useEffect(() => { gl.domElement.style.cursor = hover ? 'pointer' : '' }, [gl, hover])

  return (
    <>
      <ambientLight intensity={.55} />
      <hemisphereLight args={['#f4f6ea', '#6b5a40', .85]} />
      <directionalLight
        position={[-4, 9, 5]} intensity={2} color="#fff4e0" castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5}
        shadow-normalBias={.03}
      />
      <directionalLight position={[5, 3, -4]} color="#cfe3ef" intensity={.4} />
      <Base />
      {lotes.map((lote) => (
        <Lote
          key={lote.id} lote={lote} {...LAYOUT[lote.id]}
          seleccionado={seleccionado === lote.id} enfocado={hover === lote.id}
          onSeleccionar={onSeleccionar} onHover={onHover} reducido={reducido}
        />
      ))}
    </>
  )
}

function Caja({ position, size, color, ...props }) {
  return <mesh position={position} castShadow receiveShadow {...props}><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={.9} /></mesh>
}

function Base() {
  return (
    <>
      <Caja position={[0, -.42, 0]} size={[6.75, .5, 4.6]} color="#5a4532" />
      <Caja position={[0, -.13, 0]} size={[6.8, .12, 4.65]} color="#8a6c4b" />
      <Caja position={[0, -.03, 0]} size={[6.85, .08, 4.7]} color="#cbbd92" />
    </>
  )
}

/** Rows of a lote, spread across the short side. `along` is the axis the rows run on. */
function useFilas(w, d, alongX, separacion) {
  return useMemo(() => {
    const ancho = alongX ? d : w
    const largo = alongX ? w : d
    const cantidad = Math.max(2, Math.floor((ancho - .16) / separacion))
    const inicio = -((cantidad - 1) * separacion) / 2
    return { cantidad, largo, posiciones: Array.from({ length: cantidad }, (_, i) => inicio + i * separacion) }
  }, [w, d, alongX, separacion])
}

function Filas({ w, d, alongX, separacion, alto, grosor, color, y }) {
  const { cantidad, largo, posiciones } = useFilas(w, d, alongX, separacion)
  const malla = useRef(null)
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    posiciones.forEach((p, i) => {
      o.position.set(alongX ? 0 : p, y + alto / 2, alongX ? p : 0)
      o.scale.set(alongX ? largo - .14 : grosor, alto, alongX ? grosor : largo - .14)
      o.updateMatrix()
      malla.current.setMatrixAt(i, o.matrix)
    })
    malla.current.instanceMatrix.needsUpdate = true
  }, [posiciones, alongX, largo, grosor, alto, y])
  return (
    <instancedMesh ref={malla} args={[undefined, undefined, cantidad]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={color} roughness={.95} />
    </instancedMesh>
  )
}

/** Small sprouts dotted along the rows of a freshly sown lote. */
function Brotes({ w, d, alongX }) {
  const { posiciones, largo } = useFilas(w, d, alongX, .2)
  const puntos = useMemo(() => {
    const lista = []
    const paso = .17
    const n = Math.floor((largo - .2) / paso)
    posiciones.forEach((p, fila) => {
      for (let k = 0; k < n; k++) {
        const t = -((n - 1) * paso) / 2 + k * paso + (fila % 2) * paso / 2
        lista.push(alongX ? [t, p] : [p, t])
      }
    })
    return lista
  }, [posiciones, largo, alongX])
  const malla = useRef(null)
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    puntos.forEach(([x, z], i) => {
      o.position.set(x, .16, z)
      o.rotation.y = i * 1.7
      o.updateMatrix()
      malla.current.setMatrixAt(i, o.matrix)
    })
    malla.current.instanceMatrix.needsUpdate = true
  }, [puntos])
  return (
    <instancedMesh ref={malla} args={[undefined, undefined, puntos.length]} castShadow>
      <coneGeometry args={[.04, .1, 5]} /><meshStandardMaterial color="#8fd16a" roughness={.8} />
    </instancedMesh>
  )
}

function Rollos({ w, d }) {
  const posiciones = [[-w * .25, -d * .2], [w * .18, d * .05], [-w * .05, d * .28], [w * .3, -d * .28]]
  return posiciones.map(([x, z], i) => (
    <mesh key={i} position={[x, .2, z]} rotation={[0, i * .8, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[.11, .11, .17, 16]} /><meshStandardMaterial color="#e6c56a" roughness={.85} />
    </mesh>
  ))
}

function Cultivo({ estado, w, d, alongX }) {
  if (estado === 'sembrado') {
    return (
      <>
        <Filas w={w} d={d} alongX={alongX} separacion={.2} alto={.04} grosor={.09} color="#5e4429" y={.1} />
        <Brotes w={w} d={d} alongX={alongX} />
      </>
    )
  }
  if (estado === 'mantenimiento') {
    return <Filas w={w} d={d} alongX={alongX} separacion={.17} alto={.2} grosor={.12} color="#4f9a3d" y={.1} />
  }
  return (
    <>
      <Filas w={w} d={d} alongX={alongX} separacion={.15} alto={.025} grosor={.05} color="#b99545" y={.1} />
      <Rollos w={w} d={d} />
    </>
  )
}

const SUELO = { sembrado: '#7a5a3a', mantenimiento: '#5f4a32', cosechado: '#d9c07c' }

function Lote({ lote, x, z, w, d, seleccionado, enfocado, onSeleccionar, onHover, reducido }) {
  const grupo = useRef(null)
  const invalidate = useThree((state) => state.invalidate)
  const objetivo = seleccionado ? .18 : enfocado ? .07 : 0
  const alongX = lote.id % 2 === 0
  const etiquetas = useMemo(() => [etiqueta(lote.id, false), etiqueta(lote.id, true)], [lote.id])
  useEffect(() => () => etiquetas.forEach((t) => t.dispose()), [etiquetas])
  useEffect(() => { invalidate() }, [objetivo, invalidate])

  useFrame((_, delta) => {
    const g = grupo.current
    const siguiente = reducido ? objetivo : THREE.MathUtils.damp(g.position.y, objetivo, 10, Math.min(delta, .05))
    g.position.y = Math.abs(siguiente - objetivo) < .002 ? objetivo : siguiente
    if (g.position.y !== objetivo) invalidate()
  })

  return (
    <group
      ref={grupo} position={[x, 0, z]}
      onClick={(e) => { e.stopPropagation(); onSeleccionar(lote.id) }}
      onPointerOver={(e) => { e.stopPropagation(); onHover(lote.id) }}
      onPointerOut={() => onHover(null)}
    >
      <Caja position={[0, .05, 0]} size={[w, .1, d]} color={SUELO[lote.estado]} />
      <Cultivo estado={lote.estado} w={w} d={d} alongX={alongX} />
      {seleccionado && <Marco w={w} d={d} />}
      <sprite position={[0, seleccionado ? .82 : .66, 0]} scale={[.68, .51, 1]}>
        <spriteMaterial map={etiquetas[seleccionado ? 1 : 0]} transparent depthWrite={false} />
      </sprite>
    </group>
  )
}

function Marco({ w, d }) {
  const t = .06
  const lados = [[0, -d / 2, w + t, t], [0, d / 2, w + t, t], [-w / 2, 0, t, d + t], [w / 2, 0, t, d + t]]
  return lados.map(([x, z, a, b], i) => (
    <mesh key={i} position={[x, .07, z]}><boxGeometry args={[a, .16, b]} /><meshBasicMaterial color={OSCURO} /></mesh>
  ))
}

function etiqueta(numero, activa) {
  const lienzo = document.createElement('canvas')
  lienzo.width = 160
  lienzo.height = 120
  const g = lienzo.getContext('2d')
  g.fillStyle = activa ? LIMA : OSCURO
  g.beginPath()
  g.roundRect(8, 8, 144, 86, 22)
  g.moveTo(66, 93); g.lineTo(80, 114); g.lineTo(94, 93)
  g.fill()
  g.fillStyle = activa ? OSCURO : '#f2f3e8'
  g.font = '600 56px "Space Grotesk Variable", system-ui, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(`L${numero}`, 80, 54)
  const textura = new THREE.CanvasTexture(lienzo)
  textura.colorSpace = THREE.SRGBColorSpace
  return textura
}
