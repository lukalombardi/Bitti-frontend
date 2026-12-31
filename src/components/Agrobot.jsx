import { useEffect, useRef, useState } from 'react'
import { EJEMPLOS } from '../data/agrobot.js'
import Adjunto from './AgrobotAdjuntos.jsx'
import {
  EntradaCarga,
  HojaCarga,
  IconoConversacion,
  IconoLibreta,
  MensajesCarga,
  PASO_VUELO,
  PASOS_EN_VUELO,
  useCarga,
  vueloDeCarga,
} from './AgrobotCarga.jsx'
import { conMarcas, IconoFuente, letrasDe, useVuelos } from './AgrobotVuelo.jsx'
import AgrobotRobot from './agrobot3d/AgrobotRobot.jsx'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import './Agrobot.css'

const VEL_TIPEO = 38 // ms por letra
const VEL_PALABRA = 55 // ms por palabra
const PAUSA_LECTURA = 5200 // ms con la respuesta completa antes de pasar al siguiente
const PASO_FUENTE = 380 // ms entre cada fuente que sale del robot; tarda dos pasos en llegar al chat

// Los dos modos de Agrobot. Al cambiar, cambian juntos el título, la bajada, el chat, el robot y el fondo.
// El modo se cambia solo a mano, con el interruptor de vidrio.
const MODOS = {
  consultar: {
    titulo: ['Preguntale', 'a tu campo.'],
    bajada:
      'Agrobot conoce tus lotes, tu rodeo y tus campañas. Le escribís como a una persona y te contesta con los datos de tu campo.',
    placeholder: 'Preguntale algo a tu campo',
    nota: 'Demo con datos de ejemplo. Pronto vas a poder probarlo con tu campo.',
  },
  cargar: {
    titulo: ['Vos lo decís,', 'Agrobot lo carga.'],
    bajada:
      'Contale qué hiciste, escribiendo o por audio. Agrobot arma la carga, te pregunta si falta algo y la guarda cuando confirmás.',
    placeholder: 'Contale qué hiciste en el campo',
    nota: 'Demo con datos de ejemplo. Agrobot nunca guarda una carga sin que la confirmes.',
  },
}

// Modo Consultar. Fases: espera → escribiendo → consultando → respondiendo → listo
// En "consultando" las fuentes de los datos salen del robot y llegan a la respuesta.
// El modo Cargar está en AgrobotCarga.jsx.
// Hasta dónde baja el chat. Normalmente hasta el final: el globo que se está escribiendo ya tiene su tamaño
// final, así que se ve entero desde el principio. Si no entra entero (pantallas chicas), baja solo lo
// necesario para ver el renglón que se escribe, sin perder el principio del globo.
function destinoDelChat(el) {
  const tope = el.scrollHeight - el.clientHeight
  const ultimo = el.querySelector('.ventana-mensajes')?.lastElementChild
  const falta = ultimo?.querySelector('.por-escribir')
  if (!falta) return tope
  const estilo = getComputedStyle(el)
  const origen = el.getBoundingClientRect().top - el.scrollTop
  const inicio = ultimo.getBoundingClientRect().top - origen - parseFloat(estilo.paddingTop)
  const renglon = falta.getClientRects()[0]
  const frente = renglon ? renglon.bottom - origen + parseFloat(estilo.paddingBottom) - el.clientHeight : inicio
  return Math.min(tope, Math.max(inicio, frente))
}

export default function Agrobot() {
  const reducido = useReducedMotion()
  const [modo, setModo] = useState('consultar')
  const [cambiado, setCambiado] = useState(false) // para no animar la perilla al cargar la página
  const consultar = modo === 'consultar'
  const [indice, setIndice] = useState(0)
  const [fase, setFase] = useState('espera')
  const [letras, setLetras] = useState(0)
  const [palabras, setPalabras] = useState(0)
  const [tic, setTic] = useState(0)
  const [vuelta, setVuelta] = useState(0) // sube cada vez que arranca una consulta
  const [visible, setVisible] = useState(false)
  const [pausado, setPausado] = useState(false)
  const seccionRef = useRef(null)
  const ventanaRef = useRef(null)
  const chatRef = useRef(null)
  const carga = useCarga({ activo: !consultar, visible, pausado, reducido })

  const ejemplo = EJEMPLOS[indice]
  const palabrasRespuesta = ejemplo.respuesta.split(' ')
  const nFuentes = ejemplo.fuentes.length

  // Arranca recién cuando la ventana entra en pantalla
  useEffect(() => {
    const el = ventanaRef.current
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  // Secuencia de cada ejemplo
  useEffect(() => {
    if (reducido) {
      setFase('listo')
      setLetras(ejemplo.pregunta.length)
      setPalabras(palabrasRespuesta.length)
      return
    }
    if (!visible || !consultar) return

    let timer
    if (fase === 'espera') {
      timer = setTimeout(() => setFase('escribiendo'), 500)
    } else if (fase === 'escribiendo') {
      if (letras < ejemplo.pregunta.length) timer = setTimeout(() => setLetras((n) => n + 1), VEL_TIPEO)
      else
        timer = setTimeout(() => {
          setTic(0)
          setFase('consultando')
        }, 420)
    } else if (fase === 'consultando') {
      if (tic < nFuentes + 2) timer = setTimeout(() => setTic((n) => n + 1), tic ? PASO_FUENTE : 160)
      else timer = setTimeout(() => setFase('respondiendo'), 260)
    } else if (fase === 'respondiendo') {
      if (palabras < palabrasRespuesta.length) timer = setTimeout(() => setPalabras((n) => n + 1), VEL_PALABRA)
      else timer = setTimeout(() => setFase('listo'), 200)
    } else if (fase === 'listo' && !pausado && visible) {
      timer = setTimeout(() => irA((indice + 1) % EJEMPLOS.length), PAUSA_LECTURA)
    }
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase, letras, palabras, tic, visible, pausado, indice, reducido, consultar])

  // El chat baja solo hasta el último mensaje (así entra en pantallas bajas) y vuelve arriba en cada ejemplo nuevo
  useEffect(() => {
    const el = chatRef.current
    if (!el) return
    const empieza = consultar ? fase === 'espera' : carga.estado.paso === 0 && carga.estado.fase === 'espera'
    if (empieza) {
      el.scrollTop = 0
      return
    }
    // Cuando algo va a volar hacia el chat, el chat tiene que estar quieto: baja de una
    const deUna = reducido || (consultar && fase === 'consultando')
    const destino = destinoDelChat(el)
    if (destino - el.scrollTop > 2) el.scrollTo({ top: destino, behavior: deUna ? 'auto' : 'smooth' })
  }, [consultar, fase, palabras, indice, carga.estado, reducido])

  // Consultar: cada fuente sale del robot y queda pegada arriba de la respuesta
  const fuentesLanzadas = fase === 'consultando' ? Math.min(tic, nFuentes) : fase === 'respondiendo' || fase === 'listo' ? nFuentes : 0
  const fuentesLlegadas = fase === 'consultando' ? Math.max(0, Math.min(tic - 2, nFuentes)) : fuentesLanzadas
  useVuelos({
    lanzados: fuentesLanzadas,
    clave: `consultar-${indice}-${vuelta}`,
    apagado: reducido || !consultar,
    crear: (k) => {
      const raiz = seccionRef.current
      const hasta = raiz?.querySelector(`.ventana-chat [data-fuente="${k}"]`)
      const robot = raiz?.querySelector('.robot-escena')
      if (!hasta || !robot) return null
      const r = robot.getBoundingClientRect()
      const fantasma = hasta.cloneNode(true)
      fantasma.removeAttribute('data-fuente')
      fantasma.dataset.llego = 'true'
      return {
        fantasma,
        desde: { left: r.left + r.width * 0.5 - 4, top: r.top + r.height * 0.36 - 4, width: 8, height: 8 },
        hasta: hasta.getBoundingClientRect(),
        duracion: PASO_FUENTE * 2,
        escala: [0.4, 1],
        aparece: true,
      }
    },
  })

  // Cargar: cada palabra marcada sale de tu mensaje y cae en su renglón de la hoja
  useVuelos({
    lanzados: carga.vuelos,
    clave: `cargar-${carga.indice}-${carga.vuelta}`,
    apagado: reducido || consultar,
    crear: (k) => {
      const v = vueloDeCarga(carga.ejemplo, k)
      const raiz = seccionRef.current
      const marca = v && raiz?.querySelector(`.ventana-chat [data-marca="${v.paso}-${v.marca}"]`)
      const hasta = v && raiz?.querySelector(`.hoja [data-fila="${v.fila}"]`)
      if (!marca || !hasta) return null
      const fantasma = document.createElement('span')
      fantasma.className = 'vuelo-palabra'
      fantasma.textContent = v.palabras
      return {
        fantasma,
        desde: marca.getBoundingClientRect(),
        hasta: hasta.getBoundingClientRect(),
        duracion: PASO_VUELO * PASOS_EN_VUELO,
        alinear: 'izquierda',
        escala: [1, 0.9],
      }
    },
  })

  // Cada modo arranca su ejemplo de nuevo al volver a él
  function cambiarModo(nuevo) {
    if (nuevo === modo) return
    setModo(nuevo)
    setCambiado(true)
    if (nuevo === 'consultar') irA(indice)
    else carga.irA(carga.indice)
  }

  function irA(i) {
    setIndice(i)
    setVuelta((v) => v + 1)
    setLetras(0)
    setPalabras(0)
    setTic(0)
    setFase(reducido ? 'listo' : 'espera')
  }

  const enviada = ['consultando', 'respondiendo', 'listo'].includes(fase)
  const textoInput = fase === 'escribiendo' ? ejemplo.pregunta.slice(0, letras) : ''
  const mostrarRespuesta = fase === 'respondiendo' || fase === 'listo'
  const modoRobot = consultar
    ? ({ escribiendo: 'escuchando', consultando: 'pensando', respondiendo: 'hablando', listo: ejemplo.reaccion }[fase] ?? 'reposo')
    : carga.modoRobot
  const textos = MODOS[modo]
  const hojaAbierta = !consultar && carga.vista.abierta

  return (
    <section id="agrobot" ref={seccionRef} className={`seccion agrobot modo-${modo}${hojaAbierta ? ' hoja-abierta' : ''}`}>
      {/* Fondo de la sección: en Cargar se tiñe de lima y aparecen renglones de libreta */}
      <div className="agrobot-fondo" aria-hidden="true">
        <span className="agrobot-fondo-brillo" />
        <span className="agrobot-fondo-renglones" />
      </div>
      <div className="contenedor">
        <p className="seccion-indice">02 / Inteligencia para tu día a día</p>
        <div className="agrobot-cabecera">
          {/* Los dos textos ocupan la misma celda: el alto queda reservado y la página no salta al cambiar */}
          <h2 className="titulo agrobot-titulo">
            {Object.entries(MODOS).map(([id, m]) => (
              <span key={id} className="agrobot-cambia" data-activo={id === modo} aria-hidden={id !== modo}>
                {m.titulo[0]}
                <br />
                {m.titulo[1]}
              </span>
            ))}
          </h2>
          <p className="bajada agrobot-bajada">
            {Object.entries(MODOS).map(([id, m]) => (
              <span key={id} className="agrobot-cambia" data-activo={id === modo} aria-hidden={id !== modo}>
                {m.bajada}
              </span>
            ))}
          </p>
        </div>

        <div
          className="agrobot-escenario"
          onMouseEnter={() => setPausado(true)}
          onMouseLeave={() => setPausado(false)}
          onFocus={() => setPausado(true)}
          onBlur={() => setPausado(false)}
        >
          <div className="agrobot-demo">
          <div className="ventana" ref={ventanaRef}>
            <div className="ventana-barra">
              <span className="ventana-titulo">
                <span className="ventana-avatar" aria-hidden="true" />
                Agrobot
                <span className="ventana-modo" key={modo}>
                  {consultar ? 'Consultas' : 'Cargas'}
                </span>
              </span>
              <span className="ventana-campo">La Esperanza</span>
            </div>

            <div
              className="ventana-chat"
              ref={chatRef}
              aria-live="polite"
              aria-atomic="false"
              onScroll={(e) => {
                // Con la conversación ya subida, lo de arriba se desvanece más suave (ver Agrobot.css)
                e.currentTarget.dataset.desplazado = e.currentTarget.scrollTop > 2
              }}
            >
              <div className={`ventana-mensajes entra-${modo}${cambiado ? ' cambio' : ''}`} key={modo}>
              {!consultar && <MensajesCarga carga={carga} pausado={pausado} />}
              {consultar && enviada && (
                <p className="msj msj-usuario" key={`p-${ejemplo.id}`}>
                  {ejemplo.pregunta}
                </p>
              )}
              {consultar && (fase === 'consultando' || mostrarRespuesta) && (
                <div className="msj msj-bot" key={`r-${ejemplo.id}`}>
                  {/* De dónde sale cada dato: llegan volando desde el robot */}
                  <p className="fuentes">
                    <span className="fuentes-titulo">Datos de</span>
                    {ejemplo.fuentes.map((f, k) => (
                      <span className="fuente" key={f.nombre} data-fuente={k} data-llego={k < fuentesLlegadas}>
                        <IconoFuente tipo={f.tipo} />
                        <strong>{f.nombre}</strong>
                        {f.detalle && <span>{f.detalle}</span>}
                      </span>
                    ))}
                  </p>
                  {fase === 'consultando' ? (
                    <p className="pensando" aria-label="Agrobot está revisando tus datos">
                      <span />
                      <span />
                      <span />
                    </p>
                  ) : (
                    <p>
                      {conMarcas(ejemplo.respuesta, ejemplo.marcas, {
                        visibles: letrasDe(ejemplo.respuesta, palabras),
                        reservar: true,
                        props: () => ({ className: 'marca-dato' }),
                      })}
                    </p>
                  )}
                  {fase === 'listo' && <Adjunto adjunto={ejemplo.adjunto} />}
                </div>
              )}
              </div>
            </div>

            {!consultar ? (
              <EntradaCarga carga={carga} placeholder={textos.placeholder} />
            ) : (
            <div className="ventana-input" aria-hidden="true">
              <span className={`ventana-texto ${textoInput ? '' : 'vacio'}`}>
                {textoInput || textos.placeholder}
                {fase === 'escribiendo' && <span className="cursor" />}
              </span>
              <span className={`ventana-enviar ${fase === 'escribiendo' && letras === ejemplo.pregunta.length ? 'activo' : ''}`}>
                <svg viewBox="0 0 20 20" width="18" height="18">
                  <path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
            )}

            {/* Interruptor de vidrio: el mismo del prototipo, con nombre en cada lado */}
            <div className="ventana-pie">
              <div className={`vidrio vidrio-${modo}${cambiado ? ' cambiado' : ''}`} role="group" aria-label="Qué querés hacer con Agrobot">
                <span className="vidrio-perilla" aria-hidden="true" />
                <button type="button" aria-pressed={consultar} onClick={() => cambiarModo('consultar')}>
                  <IconoConversacion />
                  Consultar
                </button>
                <button type="button" aria-pressed={!consultar} onClick={() => cambiarModo('cargar')}>
                  <IconoLibreta />
                  Cargar
                </button>
              </div>
            </div>
          </div>
          <AgrobotRobot modo={modoRobot} reducido={reducido} cargar={!consultar} hoja={consultar ? 'vacia' : carga.hoja} />
          {!consultar && <HojaCarga carga={carga} />}
          </div>

          {consultar ? (
            <div className="agrobot-ejemplos" role="tablist" aria-label="Ejemplos de preguntas" key="consultar">
              {EJEMPLOS.map((e, i) => (
                <button
                  key={e.id}
                  role="tab"
                  aria-selected={i === indice}
                  className="ejemplo-tab"
                  onClick={() => irA(i)}
                >
                  {e.pestana}
                  {i === indice && fase === 'listo' && !pausado && !reducido && (
                    <span className="ejemplo-progreso" style={{ animationDuration: `${PAUSA_LECTURA}ms` }} />
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="agrobot-ejemplos" role="tablist" aria-label="Ejemplos de cargas" key="cargar">
              {carga.ejemplos.map((e, i) => (
                <button
                  key={e.id}
                  role="tab"
                  aria-selected={i === carga.indice}
                  className="ejemplo-tab"
                  onClick={() => carga.irA(i)}
                >
                  {e.pestana}
                  {i === carga.indice && carga.estado.fase === 'listo' && !pausado && !reducido && (
                    <span className="ejemplo-progreso" style={{ animationDuration: `${carga.pausaLectura}ms` }} />
                  )}
                </button>
              ))}
            </div>
          )}
          <p className="nota agrobot-nota">{textos.nota}</p>
        </div>
      </div>
    </section>
  )
}
