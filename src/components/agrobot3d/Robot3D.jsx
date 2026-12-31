import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

// Agrobot en 3D: es el mismo modelo de RobotAgro.jsx del frontend de AgroControl
// (mismas geometrías, medidas, materiales y colores), copiado acá sin tocar ese repo.
// Se le suman los comportamientos de la landing: gestos según el chat, saludo y alerta.
// Se carga diferido desde Agrobot.jsx para que three no pese en la intro.
//
// Brazos: rotación z negativa abre el izquierdo hacia afuera, positiva abre el derecho.
// Props
//   modo:     'reposo' | 'escuchando' | 'pensando' | 'hablando' | 'datos' | 'alerta' | 'explicando' | 'contento'
//   activo:   false pausa el render (sección fuera de pantalla)
//   reducido: prefers-reduced-motion. Queda quieto y solo cambia la expresión.
//   saludo:   número que cambia para disparar un saludo con la mano
//   seguirMouse: la cabeza y los ojos siguen al puntero (solo con mouse)
//   cargar:   modo Cargar del chat. Saca el portapapeles del prototipo del Agrobot transaccional
//             (misma pieza que RobotAgro.jsx de Asistente-Transaccional) y lo sostiene con la izquierda.
//   hoja:     'vacia' | 'escrita' | 'firmada'. Al pasar a escrita anota los renglones con el lápiz;
//             al pasar a firmada aparece el tilde de carga guardada.

// Mismos colores que el robot de AgroControl (tokens.css del frontend actual).
// Solo se suma el naranja de alerta de BITTI.
const COLOR = {
  cuerpo: '#f1f3e8', // --surface-cream
  visor: '#043c2c', // --ink
  ojos: '#ccf46c', // --lime
  alerta: '#E8833A',
  acento: '#326252', // --forest
  sombrero: '#89cc2c', // --lime-strong
  hoja: '#89cc2c', // --lime-strong
  luzFria: '#93a6c3', // --steel-soft
}

const COLOR_OJOS = new THREE.Color(COLOR.ojos)
const COLOR_ALERTA = new THREE.Color(COLOR.alerta)
const MAX_GIRO_Y = 0.6
const MAX_GIRO_X = 0.3

export default function Robot3D(props) {
  const { activo, reducido } = props
  return (
    <Canvas
      className="robot-canvas"
      frameloop={!activo ? 'never' : reducido ? 'demand' : 'always'}
      dpr={[1, 1.5]}
      flat
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      camera={{ position: [0, 0.2, 6], fov: 34 }}
    >
      <Escena {...props} />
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

function crearFormaHoja() {
  const forma = new THREE.Shape()
  forma.moveTo(0, 0)
  forma.quadraticCurveTo(0.14, 0.06, 0.24, 0)
  forma.quadraticCurveTo(0.14, -0.08, 0, 0)
  return forma
}

const acotar = (v, a, b) => Math.min(b, Math.max(a, v))

// Curva con un pequeño rebote al final (para que el portapapeles "caiga" en la mano).
const conRebote = (x) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2)

// Portapapeles guardado (detrás del cuerpo, chico) y en la mano (al frente, a la izquierda).
const GUARDADO = { pos: new THREE.Vector3(-0.2, -0.7, -0.45), rotY: -Math.PI, escala: 0.25 }
const EN_MANO = { pos: new THREE.Vector3(-0.26, -0.8, 0.6), rotY: 0.32, escala: 1 }
const RENGLONES = [0.13, 0.03, -0.07, -0.17]
const ANOTAR = 1.6 // segundos que tarda en escribir la hoja

function Escena({ modo = 'reposo', reducido, saludo = 0, seguirMouse = true, cargar = false, hoja = 'vacia' }) {
  const { invalidate } = useThree()
  const raiz = useRef(null)
  const cuerpo = useRef(null)
  const cabeza = useRef(null)
  const brote = useRef(null)
  const brazoIzq = useRef(null)
  const brazoDer = useRef(null)
  const ojosGrupo = useRef(null)
  const ojos = useRef([])
  const boca = useRef(null)
  const luzPecho = useRef(null)
  const holo = useRef([])
  const sombra = useRef(null)
  const portapapeles = useRef(null)
  const lapiz = useRef(null)
  const renglones = useRef([])
  const tilde = useRef(null)

  const mouse = useRef({ x: 0, y: 0 })
  const reloj = useRef(0)
  const inicioModo = useRef(0)
  const inicioSaludo = useRef(-10)
  const proximoParpadeo = useRef(2)
  const colorOjo = useRef(new THREE.Color(COLOR.ojos))
  const salida = useRef(cargar ? 1 : 0) // 0 = portapapeles guardado, 1 = en la mano
  const inicioCambio = useRef(-10)
  const inicioAnotacion = useRef(-10)
  const inicioTilde = useRef(-10)
  const primerCambio = useRef(true)

  const mat = useMemo(() => {
    const est = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.05, ...extra })
    return {
      cuerpo: est(COLOR.cuerpo, { roughness: 0.35 }),
      visor: est(COLOR.visor, { roughness: 0.15, metalness: 0.4 }),
      ojos: new THREE.MeshStandardMaterial({ color: COLOR.ojos, emissive: COLOR.ojos, emissiveIntensity: 1.1, roughness: 0.3 }),
      luz: new THREE.MeshStandardMaterial({ color: COLOR.ojos, emissive: COLOR.ojos, emissiveIntensity: 1.2, roughness: 0.3 }),
      holo: new THREE.MeshStandardMaterial({ color: COLOR.ojos, emissive: COLOR.ojos, emissiveIntensity: 0.9, transparent: true, opacity: 0.85 }),
      acento: est(COLOR.acento),
      sombrero: est(COLOR.sombrero, { roughness: 0.7 }),
      cinta: est(COLOR.visor, { roughness: 0.6 }),
      hoja: est(COLOR.hoja, { side: THREE.DoubleSide, roughness: 0.55 }),
      sombra: new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.22, depthWrite: false }),
      // Portapapeles y lápiz (mismos materiales que en el prototipo)
      tabla: est(COLOR.acento, { roughness: 0.6 }),
      papel: est('#ffffff', { roughness: 0.9 }),
      tinta: est(COLOR.visor, { roughness: 0.8 }),
      metal: est(COLOR.visor, { roughness: 0.25, metalness: 0.6 }),
      lapiz: est(COLOR.sombrero, { roughness: 0.5 }),
      marca: new THREE.MeshStandardMaterial({ color: COLOR.ojos, emissive: COLOR.ojos, emissiveIntensity: 0.6, roughness: 0.3 }),
    }
  }, [])
  const formaHoja = useMemo(() => crearFormaHoja(), [])

  useEffect(() => () => Object.values(mat).forEach((m) => m.dispose()), [mat])

  useEffect(() => {
    if (!seguirMouse || reducido) {
      mouse.current = { x: 0, y: 0 }
      return
    }
    const alMover = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', alMover, { passive: true })
    return () => window.removeEventListener('pointermove', alMover)
  }, [seguirMouse, reducido])

  useEffect(() => {
    inicioModo.current = reloj.current
    invalidate()
  }, [modo, invalidate])

  useEffect(() => {
    if (saludo > 0) inicioSaludo.current = reloj.current
    invalidate()
  }, [saludo, invalidate])

  // Cambio de modo del chat: salto y el portapapeles sale o se guarda.
  useEffect(() => {
    if (primerCambio.current) primerCambio.current = false
    else inicioCambio.current = reloj.current
    invalidate()
  }, [cargar, invalidate])

  // Hoja escrita: anota con el lápiz. Firmada: aparece el tilde.
  useEffect(() => {
    if (hoja === 'escrita') inicioAnotacion.current = reloj.current
    if (hoja === 'firmada') inicioTilde.current = reloj.current
    invalidate()
  }, [hoja, invalidate])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    reloj.current += dt
    const t = reloj.current
    const r = t - inicioModo.current // segundos desde que cambió el modo
    const s = t - inicioSaludo.current // segundos desde el saludo
    const quieto = reducido
    // Con movimiento reducido cada valor salta directo a su objetivo
    const ir = (actual, objetivo, vel = 6) => (quieto ? objetivo : THREE.MathUtils.damp(actual, objetivo, vel, dt))

    // ---- Objetivos por modo ----
    let cabY = acotar(mouse.current.x * 0.5, -MAX_GIRO_Y, MAX_GIRO_Y)
    let cabX = acotar(mouse.current.y * 0.3, -MAX_GIRO_X, MAX_GIRO_X)
    let cabZ = 0
    let ojoX = acotar(mouse.current.x * 0.06, -0.06, 0.06)
    let ojoY = acotar(-mouse.current.y * 0.04, -0.04, 0.04)
    let ojoSX = 1
    let ojoSY = 1
    let bocaS = 0.001
    let izq = 0.15 + (quieto ? 0 : Math.sin(t * 1.6) * 0.05)
    let der = -0.15 - (quieto ? 0 : Math.sin(t * 1.6) * 0.05)
    let alturaExtra = 0
    let temblor = 0
    let alerta = false
    let luz = 1.1
    let holoAlto = 0

    switch (modo) {
      case 'escuchando':
        cabY = -0.35 + cabY * 0.3
        cabZ = 0.12
        ojoX = -0.05
        ojoSX = ojoSY = 1.15
        break
      case 'transcribiendo':
      case 'entendiendo':
      case 'pensando':
        cabY = 0.2
        cabX = -0.22
        cabZ = -0.15
        ojoX = 0.05
        ojoY = 0.05
        ojoSX = 0.8
        ojoSY = 0.55
        der = -1.9 // mano al mentón
        luz = quieto ? 1.6 : 1 + (Math.sin(t * 6) + 1) * 0.8
        break
      case 'hablando':
        cabX += quieto ? 0 : Math.sin(t * 9) * 0.04
        bocaS = quieto ? 0.7 : 0.35 + Math.abs(Math.sin(t * 11)) * 0.65
        luz = 1.6
        break
      case 'datos':
        cabY = -0.3
        cabZ = 0.06
        izq = -1.35 // señala el chat
        holoAlto = 1
        bocaS = 0.5
        break
      case 'alerta':
        alerta = true
        ojoSX = 0.9
        ojoSY = 1.45
        izq = -0.7
        der = 0.7
        temblor = quieto || r > 0.7 ? 0 : Math.sin(t * 45) * 0.04
        luz = quieto ? 2 : Math.sin(t * 10) > 0 ? 2.6 : 0.6
        break
      case 'explicando':
        izq = -0.7 - (quieto ? 0 : Math.sin(t * 3.2) * 0.45)
        der = 0.7 + (quieto ? 0 : Math.cos(t * 3.2) * 0.45)
        cabX += quieto ? 0 : Math.sin(t * 3.2) * 0.08
        bocaS = quieto ? 0.6 : 0.3 + Math.abs(Math.sin(t * 6.4)) * 0.5
        break
      case 'esperando':
        cabY = -0.3 // mira el chat, esperando la confirmación
        cabX = 0.04
        ojoX = -0.05
        break
      case 'preguntando':
        cabZ = 0.18
        cabX = -0.08
        ojoSX = ojoSY = 1.15
        bocaS = 0.35
        izq = -0.6
        der = 0.6
        break
      case 'guardado':
      case 'contento':
        ojoSX = 1.3
        ojoSY = 0.35
        izq = -2.5
        der = 2.5
        bocaS = 1
        alturaExtra = quieto ? 0 : Math.abs(Math.sin(r * 4.5)) * (r < 1.4 ? 0.3 : 0.08)
        break
      default:
        break
    }

    // Saludo: mano derecha en alto que se mueve, ojos contentos
    if (!quieto && s >= 0 && s < 1.8) {
      const subida = quieto ? 1 : Math.sin(Math.min(s / 1.8, 1) * Math.PI)
      der = THREE.MathUtils.lerp(der, 2.5 + (quieto ? 0 : Math.sin(s * 14) * 0.3), subida)
      ojoSY = THREE.MathUtils.lerp(ojoSY, 0.45, subida)
      ojoSX = THREE.MathUtils.lerp(ojoSX, 1.2, subida)
      alturaExtra = Math.max(alturaExtra, quieto ? 0 : Math.sin(Math.min(s / 0.5, 1) * Math.PI) * 0.25)
    }

    // ---- Portapapeles (modo Cargar) ----
    const c = t - inicioCambio.current // segundos desde el cambio de modo
    const a = t - inicioAnotacion.current // segundos desde que empezó a anotar
    if (quieto) salida.current = cargar ? 1 : 0
    else {
      const paso = dt / (cargar ? 0.7 : 0.45)
      salida.current = cargar ? Math.min(1, salida.current + paso) : Math.max(0, salida.current - paso)
    }
    const sp = salida.current
    const movida = cargar ? conRebote(sp) : sp * sp
    const sostener = Math.min(1, movida)
    const anotando = cargar && hoja !== 'vacia' && a >= 0 && a < ANOTAR
    let izqX = 0
    let derX = 0
    if (sostener > 0) {
      izq = THREE.MathUtils.lerp(izq, -0.2, sostener) // la izquierda sostiene la tabla adelante
      izqX = THREE.MathUtils.lerp(0, -1.05, sostener)
    }
    if (anotando && !quieto) {
      const entrada = Math.sin(Math.min(a / ANOTAR, 1) * Math.PI) // va al papel y vuelve
      der = THREE.MathUtils.lerp(der, -0.5 + Math.sin(a * 22) * 0.06, entrada)
      derX = THREE.MathUtils.lerp(0, -1.3 + Math.sin(a * 17) * 0.05, entrada)
      cabY = THREE.MathUtils.lerp(cabY, -0.35, entrada) // mira la hoja
      cabX = THREE.MathUtils.lerp(cabX, 0.3, entrada)
    }
    if (!quieto && c >= 0 && c < 0.5) alturaExtra = Math.max(alturaExtra, Math.sin((c / 0.5) * Math.PI) * 0.22)

    // ---- Aplicar ----
    const flotacion = quieto ? 0 : Math.sin(t * 1.6) * 0.07
    if (raiz.current) {
      raiz.current.position.y = ir(raiz.current.position.y, flotacion + alturaExtra, 12)
      raiz.current.position.x = temblor
      raiz.current.rotation.y = quieto ? 0 : Math.sin(t * 0.5) * 0.08
    }
    if (sombra.current && raiz.current) {
      const esc = 1 - raiz.current.position.y * 0.9
      sombra.current.scale.set(esc, esc, 1)
      sombra.current.material.opacity = 0.22 * esc
    }
    if (cabeza.current) {
      cabeza.current.rotation.y = ir(cabeza.current.rotation.y, cabY)
      cabeza.current.rotation.x = ir(cabeza.current.rotation.x, cabX)
      cabeza.current.rotation.z = ir(cabeza.current.rotation.z, cabZ)
    }
    if (ojosGrupo.current) {
      ojosGrupo.current.position.x = ir(ojosGrupo.current.position.x, ojoX, 10)
      ojosGrupo.current.position.y = ir(ojosGrupo.current.position.y, ojoY, 10)
    }

    // Parpadeo cada 2-5 s
    let parpadeo = 1
    if (!quieto && t > proximoParpadeo.current) {
      const fase = (t - proximoParpadeo.current) / 0.16
      if (fase >= 1) proximoParpadeo.current = t + 2 + Math.random() * 3
      else parpadeo = Math.max(0.1, Math.abs(Math.cos(fase * Math.PI)))
    }
    ojos.current.forEach((ojo) => {
      if (!ojo) return
      ojo.scale.x = ir(ojo.scale.x, ojoSX, 12)
      ojo.userData.alto = ir(ojo.userData.alto ?? 1, ojoSY, 12)
      ojo.scale.y = ojo.userData.alto * parpadeo
    })

    colorOjo.current.lerp(alerta ? COLOR_ALERTA : COLOR_OJOS, quieto ? 1 : 1 - Math.exp(-8 * dt))
    mat.ojos.color.copy(colorOjo.current)
    mat.ojos.emissive.copy(colorOjo.current)
    mat.luz.color.copy(colorOjo.current)
    mat.luz.emissive.copy(colorOjo.current)
    mat.luz.emissiveIntensity = luz

    if (boca.current) boca.current.scale.x = ir(boca.current.scale.x, bocaS, 14)
    if (brazoIzq.current) {
      brazoIzq.current.rotation.z = ir(brazoIzq.current.rotation.z, izq, 7)
      brazoIzq.current.rotation.x = ir(brazoIzq.current.rotation.x, izqX, 9)
    }
    if (brazoDer.current) {
      brazoDer.current.rotation.z = ir(brazoDer.current.rotation.z, der, anotando ? 14 : 7)
      brazoDer.current.rotation.x = ir(brazoDer.current.rotation.x, derX, anotando ? 14 : 7)
    }

    if (portapapeles.current) {
      portapapeles.current.visible = sp > 0.01
      portapapeles.current.position.lerpVectors(GUARDADO.pos, EN_MANO.pos, movida)
      portapapeles.current.rotation.y = THREE.MathUtils.lerp(GUARDADO.rotY, EN_MANO.rotY, sostener)
      portapapeles.current.rotation.x = -0.18 + (quieto ? 0 : Math.sin(t * 1.6 + 0.5) * 0.03)
      portapapeles.current.scale.setScalar(THREE.MathUtils.lerp(GUARDADO.escala, EN_MANO.escala, sostener))
    }
    if (lapiz.current) {
      lapiz.current.visible = sp > 0.5
      lapiz.current.scale.setScalar(Math.max(0.001, acotar((sp - 0.5) * 2, 0, 1)))
    }
    // Renglones: con la hoja vacía no hay nada; al anotar se escriben uno por uno.
    renglones.current.forEach((renglon, i) => {
      if (!renglon) return
      const avance = hoja === 'vacia' ? 0 : quieto ? 1 : acotar((a - i * 0.35) / 0.35, 0, 1)
      renglon.scale.x = Math.max(0.001, avance * (i === RENGLONES.length - 1 ? 0.55 : 1))
    })
    if (tilde.current) {
      const d = t - inicioTilde.current
      const escala = hoja !== 'firmada' || d < 0 ? 0 : quieto ? 1 : conRebote(Math.min(1, d / 0.45))
      tilde.current.visible = escala > 0.01
      tilde.current.scale.setScalar(Math.max(0.001, escala))
    }
    if (cuerpo.current) cuerpo.current.rotation.z = ir(cuerpo.current.rotation.z, modo === 'datos' ? 0.05 : 0, 4)

    // Barras holográficas que salen de la mano izquierda (modo datos)
    holo.current.forEach((barra, i) => {
      if (!barra) return
      const alto = holoAlto * [0.5, 0.8, 0.35][i]
      const demora = quieto ? 1 : acotar((r - i * 0.12) / 0.4, 0, 1)
      barra.scale.y = Math.max(0.001, ir(barra.scale.y, alto * (holoAlto ? demora : 0) + 0.001, 10))
      barra.position.y = barra.scale.y * 0.25
      barra.visible = barra.scale.y > 0.02
    })

    if (brote.current) {
      brote.current.rotation.z = quieto ? 0 : Math.sin(t * 2.2) * 0.18
      brote.current.rotation.x = quieto ? 0 : Math.sin(t * 1.3 + 1) * 0.08
    }
  })

  return (
    <>
      <hemisphereLight args={[COLOR.cuerpo, COLOR.visor, 0.9]} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <directionalLight position={[-4, 2, -3]} intensity={1.4} color={COLOR.luzFria} />
      <pointLight position={[0, 0.5, 2.5]} intensity={0.6} color={COLOR.ojos} />

      <mesh ref={sombra} position={[0, -1.6, 0]} rotation-x={-Math.PI / 2} material={mat.sombra}>
        <circleGeometry args={[0.75, 40]} />
      </mesh>

      <group ref={raiz}>
        <group ref={cuerpo}>
          <mesh position={[0, -0.78, 0]} material={mat.cuerpo}>
            <capsuleGeometry args={[0.5, 0.32, 12, 32]} />
          </mesh>
          {/* Panel del pecho con una luz que acompaña el estado */}
          <mesh position={[0, -0.72, 0.46]} rotation-x={Math.PI / 2} material={mat.acento}>
            <cylinderGeometry args={[0.2, 0.2, 0.06, 32]} />
          </mesh>
          <mesh ref={luzPecho} position={[0, -0.72, 0.5]} material={mat.luz}>
            <sphereGeometry args={[0.07, 20, 16]} />
          </mesh>
        </group>

        {/* Brazos: el grupo es el hombro */}
        <group ref={brazoIzq} position={[-0.52, -0.5, 0]}>
          <mesh position={[-0.06, -0.26, 0]} material={mat.cuerpo}>
            <capsuleGeometry args={[0.1, 0.3, 8, 16]} />
          </mesh>
          <mesh position={[-0.06, -0.52, 0]} material={mat.acento}>
            <sphereGeometry args={[0.11, 20, 16]} />
          </mesh>
          {/* Datos que "muestra" con la mano */}
          <group position={[-0.06, -0.72, 0.1]} rotation-z={1.35}>
            {[-0.16, 0, 0.16].map((x, i) => (
              <mesh
                key={x}
                ref={(el) => {
                  holo.current[i] = el
                }}
                position={[x, 0, 0]}
                material={mat.holo}
                scale={[1, 0.001, 1]}
              >
                <boxGeometry args={[0.1, 0.5, 0.04]} />
              </mesh>
            ))}
          </group>
        </group>
        <group ref={brazoDer} position={[0.52, -0.5, 0]}>
          <mesh position={[0.06, -0.26, 0]} material={mat.cuerpo}>
            <capsuleGeometry args={[0.1, 0.3, 8, 16]} />
          </mesh>
          <mesh position={[0.06, -0.52, 0]} material={mat.acento}>
            <sphereGeometry args={[0.11, 20, 16]} />
          </mesh>
          {/* Lápiz (solo en modo Cargar) */}
          <group ref={lapiz} position={[0.06, -0.56, 0.06]} rotation={[0.3, 0, 0.9]} visible={false}>
            <mesh material={mat.lapiz}>
              <cylinderGeometry args={[0.025, 0.025, 0.26, 12]} />
            </mesh>
            <mesh position={[0, -0.15, 0]} material={mat.tinta}>
              <coneGeometry args={[0.025, 0.05, 12]} />
            </mesh>
          </group>
        </group>

        {/* Portapapeles del modo Cargar */}
        <group ref={portapapeles} visible={false}>
          <mesh material={mat.tabla}>
            <boxGeometry args={[0.5, 0.64, 0.03]} />
          </mesh>
          <mesh position={[0, 0, 0.017]} material={mat.papel}>
            <boxGeometry args={[0.42, 0.54, 0.006]} />
          </mesh>
          <mesh position={[0, 0.31, 0.03]} material={mat.metal}>
            <boxGeometry args={[0.2, 0.07, 0.04]} />
          </mesh>
          {RENGLONES.map((y, i) => (
            <group
              key={y}
              ref={(el) => {
                renglones.current[i] = el
              }}
              position={[-0.16, y, 0.022]}
            >
              <mesh position={[0.16, 0, 0]} material={mat.tinta}>
                <boxGeometry args={[0.32, 0.022, 0.004]} />
              </mesh>
            </group>
          ))}
          {/* Tilde: carga guardada */}
          <group ref={tilde} position={[0.15, -0.19, 0.03]} visible={false}>
            <mesh material={mat.tinta}>
              <circleGeometry args={[0.1, 28]} />
            </mesh>
            <mesh position={[-0.04, -0.01, 0.002]} rotation-z={-Math.PI / 4} material={mat.marca}>
              <boxGeometry args={[0.06, 0.022, 0.004]} />
            </mesh>
            <mesh position={[0.015, 0.012, 0.002]} rotation-z={Math.PI / 3.4} material={mat.marca}>
              <boxGeometry args={[0.11, 0.022, 0.004]} />
            </mesh>
          </group>
        </group>

        <mesh position={[0, -0.15, 0]} material={mat.acento}>
          <cylinderGeometry args={[0.16, 0.2, 0.16, 24]} />
        </mesh>

        {/* Cabeza */}
        <group ref={cabeza} position={[0, 0.38, 0]}>
          <mesh scale={[1.12, 0.9, 1]} material={mat.cuerpo}>
            <sphereGeometry args={[0.6, 48, 32]} />
          </mesh>
          <mesh scale={[1.12, 0.9, 1]} material={mat.visor}>
            <sphereGeometry args={[0.612, 48, 24, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.5, 1.0]} />
          </mesh>
          <group ref={ojosGrupo}>
            {[-0.2, 0.2].map((x, i) => (
              <mesh
                key={x}
                ref={(el) => {
                  ojos.current[i] = el
                }}
                position={[x, 0.05, 0.585]}
                material={mat.ojos}
              >
                <capsuleGeometry args={[0.055, 0.08, 6, 16]} />
              </mesh>
            ))}
            <mesh ref={boca} position={[0, -0.15, 0.58]} rotation-z={Math.PI / 2} scale={[0.001, 1, 1]} material={mat.ojos}>
              <capsuleGeometry args={[0.025, 0.16, 4, 12]} />
            </mesh>
          </group>
          {[-0.68, 0.68].map((x) => (
            <mesh key={x} position={[x, 0, 0]} rotation-z={Math.PI / 2} material={mat.acento}>
              <cylinderGeometry args={[0.12, 0.12, 0.08, 24]} />
            </mesh>
          ))}

          {/* Sombrero de campo con un brote */}
          <group position={[0, 0.48, 0]} rotation={[-0.08, 0, 0.1]}>
            <mesh material={mat.sombrero}>
              <cylinderGeometry args={[0.92, 0.95, 0.04, 48]} />
            </mesh>
            <mesh position={[0, 0.15, 0]} material={mat.sombrero}>
              <cylinderGeometry args={[0.4, 0.5, 0.28, 40]} />
            </mesh>
            <mesh position={[0, 0.06, 0]} material={mat.cinta}>
              <cylinderGeometry args={[0.495, 0.505, 0.08, 40]} />
            </mesh>
            <group ref={brote} position={[0, 0.28, 0]}>
              <mesh position={[0, 0.14, 0]} material={mat.acento}>
                <cylinderGeometry args={[0.025, 0.035, 0.28, 12]} />
              </mesh>
              <mesh position={[0, 0.28, 0]} rotation={[0, 0, 0.5]} material={mat.hoja}>
                <shapeGeometry args={[formaHoja]} />
              </mesh>
              <mesh position={[0, 0.25, 0]} rotation={[0, Math.PI, 0.6]} material={mat.hoja}>
                <shapeGeometry args={[formaHoja]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </>
  )
}
