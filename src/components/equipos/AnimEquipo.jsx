import { useEffect, useRef, useState } from 'react'
import Ilustracion from './Ilustracion.jsx'

// Cada animación se baja recién cuando se abre su carta.
const CARGAR = {
  estaca: () => import('./estaca/escena.js').then((m) => m.montarEstaca),
  collar: () => import('./collar/escena.js').then((m) => m.montarCollar),
  estacion: () => import('./estacion/escena.js').then((m) => m.montarEstacion),
}

function hayWebGL() {
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2')
    const disponible = Boolean(gl)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return disponible
  } catch {
    return false
  }
}

function Icono({ tipo }) {
  const d = {
    ant: 'M14.5 6 8.5 12l6 6',
    sig: 'm9.5 6 6 6-6 6',
    pausa: 'M9 6.5v11M15 6.5v11',
    seguir: 'M8.5 6.2v11.6L18 12z',
  }[tipo]
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d={d} fill={tipo === 'seguir' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function AnimEquipo({ id, reducido }) {
  const escenario = useRef(null)
  const control = useRef(null)
  const [pasos, setPasos] = useState([])
  const [paso, setPaso] = useState(0)
  const [lectura, setLectura] = useState('')
  const [estado, setEstado] = useState('cargando') // cargando | listo | sin-3d | error
  const [pausado, setPausado] = useState(reducido)
  const [mostrarCarga, setMostrarCarga] = useState(false)

  useEffect(() => {
    let vivo = true
    let ctl = null
    let enPantalla = false
    const nodo = escenario.current
    setEstado('cargando')
    setMostrarCarga(false)
    setPasos([])
    setPaso(0)
    setLectura('')
    setPausado(reducido)
    const aviso = setTimeout(() => vivo && setMostrarCarga(true), 150)
    if (id === 'estaca' && !hayWebGL()) {
      setEstado('sin-3d')
      return () => clearTimeout(aviso)
    }
    CARGAR[id]()
      .then((montar) => vivo ? montar(nodo, { reducido, alPaso: (i) => vivo && setPaso(i), alLeer: (t) => vivo && setLectura(t) }) : null)
      .then((c) => {
        if (!c) return
        if (!vivo) return c.destruir()
        ctl = c
        control.current = c
        c.visible(enPantalla && !document.hidden)
        setPasos(c.pasos)
        setEstado('listo')
      })
      .catch(() => vivo && setEstado('error'))
    const actualizarVisibilidad = () => ctl?.visible(enPantalla && !document.hidden)
    const io = new IntersectionObserver(([e]) => {
      enPantalla = e.isIntersecting
      actualizarVisibilidad()
    })
    io.observe(nodo)
    document.addEventListener('visibilitychange', actualizarVisibilidad)
    return () => {
      vivo = false
      clearTimeout(aviso)
      io.disconnect()
      document.removeEventListener('visibilitychange', actualizarVisibilidad)
      ctl?.destruir()
      control.current = null
    }
  }, [id, reducido])

  const ir = (i) => control.current?.ir(i)
  const alternar = () => {
    const v = !pausado
    setPausado(v)
    control.current?.pausar(v)
  }
  const actual = pasos[paso]

  return (
    <div className={`anim anim-${id}`}>
      <div className="anim-escenario" ref={escenario}>
        {estado === 'cargando' && mostrarCarga && (
          <p className="anim-estado" role="status">
            Cargando la animación…
          </p>
        )}
        {(estado === 'sin-3d' || estado === 'error') && (
          <div className="anim-respaldo">
            <Ilustracion id={id} />
            <p>{estado === 'sin-3d' ? 'Tu navegador no muestra 3D. Esta es la estaca en dibujo.' : 'No pudimos cargar la animación. Probá recargar la página.'}</p>
          </div>
        )}
      </div>

      {estado === 'listo' && actual && (
        <div className="anim-relato">
          <div className="anim-texto" aria-live="polite">
            <p className="anim-n">
              Paso {paso + 1} de {pasos.length}
            </p>
            <h4>{actual.t}</h4>
            <p>{actual.x}</p>
            {lectura && <p className="anim-lectura">{lectura}</p>}
          </div>
          <div className="anim-controles">
            <button type="button" className="anim-boton" onClick={() => ir(paso - 1)} aria-label="Paso anterior" title="Paso anterior">
              <Icono tipo="ant" />
            </button>
            <button type="button" className="anim-boton" onClick={alternar} aria-label={pausado ? 'Seguir la animación' : 'Pausar la animación'} title={pausado ? 'Seguir' : 'Pausar'}>
              <Icono tipo={pausado ? 'seguir' : 'pausa'} />
            </button>
            <button type="button" className="anim-boton" onClick={() => ir(paso + 1)} aria-label="Paso siguiente" title="Paso siguiente">
              <Icono tipo="sig" />
            </button>
            <ol className="anim-puntos">
              {pasos.map((p, i) => (
                <li key={p.t}>
                  <button type="button" aria-label={`Ir al paso ${i + 1}: ${p.t}`} aria-current={i === paso ? 'step' : undefined} onClick={() => ir(i)} />
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  )
}
