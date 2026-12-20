import { useCallback, useEffect, useRef, useState } from 'react'
import { enviarConsulta } from '../services/api.js'
import { CONTACTO } from '../data/contenido.js'
import AgrobotRobot from './agrobot3d/AgrobotRobot.jsx'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import './Contacto.css'

const INTERESES = ['Estaca de humedad', 'Collar para ganado', 'Gestión de campañas', 'Agrobot']
const VACIO = { nombre: '', contacto: '', zona: '', mensaje: '', interes: [] }
const TIPEO = 750 // ms que Agrobot "escribe" antes de cada mensaje

function validarContacto(valor) {
  const v = valor.trim()
  if (!v) return 'Necesito un email o un WhatsApp para que el equipo te responda.'
  const esEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
  const esTel = /^[+\d][\d\s-]{7,}$/.test(v)
  if (!esEmail && !esTel) return 'Mmm, eso no parece un email ni un número. Probá de nuevo (si es WhatsApp, con código de área).'
  return ''
}

// Pasos de la charla. Cada uno define qué pregunta Agrobot y cómo responde el usuario.
const PASOS = {
  nombre: { pregunta: () => '¿Cómo te llamás?', tipo: 'texto', placeholder: 'Tu nombre', autoComplete: 'given-name' },
  contacto: {
    pregunta: (d) => `Un gusto, ${d.nombre}. ¿Dónde te escribimos? Dejame un email o un WhatsApp.`,
    tipo: 'texto',
    placeholder: 'Email o WhatsApp',
    autoComplete: 'email',
  },
  zona: {
    pregunta: () => '¿En qué localidad está tu campo?',
    tipo: 'texto',
    placeholder: 'Ej.: Pergamino, Buenos Aires',
    saltar: 'Prefiero no decir',
  },
  interes: { pregunta: () => '¿Qué te interesa de BITTI? Podés elegir varias.', tipo: 'opciones' },
  mensaje: {
    pregunta: () => '¿Querés contarme algo más de tu campo? Qué producís, cuántas hectáreas, lo que quieras.',
    tipo: 'texto',
    placeholder: 'Contame de tu campo',
    saltar: 'No, eso es todo',
  },
  confirmar: { tipo: 'confirmar' },
  enviando: { tipo: 'ninguno' },
  listo: { tipo: 'reiniciar' },
  error: { tipo: 'reintentar' },
}
const ORDEN = ['nombre', 'contacto', 'zona', 'interes', 'mensaje', 'confirmar']

function resumen(d) {
  return [
    `Nombre: ${d.nombre}`,
    `Contacto: ${d.contacto}`,
    d.zona && `Campo en: ${d.zona}`,
    d.interes.length > 0 && `Le interesa: ${d.interes.join(', ')}`,
    d.mensaje && `Comentario: ${d.mensaje}`,
  ].filter(Boolean)
}

export default function Contacto() {
  const reducido = useReducedMotion()
  const [mensajes, setMensajes] = useState([])
  const [escribiendo, setEscribiendo] = useState(false) // Agrobot tipeando
  const [paso, setPaso] = useState(null) // null mientras habla
  const [texto, setTexto] = useState('')
  const [elegidos, setElegidos] = useState([])
  const [hablando, setHablando] = useState(false)
  const [saludar, setSaludar] = useState(0)
  const datos = useRef(VACIO)
  const timers = useRef([])
  const chatRef = useRef(null)
  const inputRef = useRef(null)
  const ventanaRef = useRef(null)
  const empezo = useRef(false)
  const idMsj = useRef(0)

  const agregar = (de, contenido) => setMensajes((m) => [...m, { id: ++idMsj.current, de, contenido }])

  // Agrobot dice una o más líneas, de a una con "escribiendo…" entre medio, y después pasa al paso indicado.
  const decir = useCallback(
    (lineas, siguiente) => {
      setPaso(null)
      const espera = reducido ? 0 : TIPEO
      let t = 0
      lineas.forEach((linea, i) => {
        timers.current.push(setTimeout(() => setEscribiendo(true), t))
        t += espera + (i === 0 ? 0 : Math.min(600, String(linea).length * 8))
        timers.current.push(
          setTimeout(() => {
            setEscribiendo(false)
            agregar('bot', linea)
            setHablando(true)
          }, t),
        )
        t += reducido ? 0 : 250
      })
      timers.current.push(setTimeout(() => setHablando(false), t + 1200))
      timers.current.push(setTimeout(() => setPaso(siguiente), t))
    },
    [reducido],
  )

  const preguntar = (nombrePaso) => {
    const p = PASOS[nombrePaso]
    decir([p.pregunta(datos.current)], nombrePaso)
  }

  const empezar = useCallback(() => {
    datos.current = VACIO
    setMensajes([])
    setElegidos([])
    setTexto('')
    decir(['Hola, soy Agrobot. Te hago unas preguntas rápidas para sumarte a las primeras pruebas de BITTI.', PASOS.nombre.pregunta()], 'nombre')
  }, [decir])

  // Arranca la charla cuando la sección entra en pantalla
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !empezo.current) {
          empezo.current = true
          empezar()
        }
      },
      { threshold: 0.35 },
    )
    obs.observe(ventanaRef.current)
    const lista = timers.current
    return () => {
      obs.disconnect()
      lista.forEach(clearTimeout)
    }
  }, [empezar])

  // Siempre muestra el último mensaje (sin mover la página)
  useEffect(() => {
    const el = chatRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reducido ? 'auto' : 'smooth' })
  }, [mensajes, escribiendo, paso, reducido])

  // Cuando le toca al usuario escribir, el foco va al campo (solo si ya estaba interactuando)
  useEffect(() => {
    if (PASOS[paso]?.tipo === 'texto' && mensajes.some((m) => m.de === 'usuario')) inputRef.current?.focus({ preventScroll: true })
  }, [paso, mensajes])

  function siguienteDe(actual) {
    return ORDEN[ORDEN.indexOf(actual) + 1]
  }

  function avanzar(actual) {
    const sig = siguienteDe(actual)
    if (sig === 'confirmar') {
      decir([
        'Perfecto, esto es lo que le paso al equipo:',
        { tipo: 'resumen', lineas: resumen(datos.current) },
        '¿Lo envío?',
      ], 'confirmar')
    } else {
      preguntar(sig)
    }
  }

  function responderTexto(e) {
    e.preventDefault()
    const valor = texto.trim()
    const actual = paso
    if (!valor) {
      if (actual === 'nombre') return decir(['Decime aunque sea cómo te llamo.'], 'nombre')
      if (actual === 'contacto') return decir([validarContacto('')], 'contacto')
      return
    }
    agregar('usuario', valor)
    setTexto('')
    if (actual === 'contacto') {
      const error = validarContacto(valor)
      if (error) return decir([error], 'contacto')
    }
    datos.current = { ...datos.current, [actual]: valor }
    avanzar(actual)
  }

  function saltear() {
    agregar('usuario', PASOS[paso].saltar)
    setTexto('')
    avanzar(paso)
  }

  function confirmarIntereses() {
    agregar('usuario', elegidos.length ? elegidos.join(', ') : 'Todavía no sé, quiero conocer más')
    datos.current = { ...datos.current, interes: elegidos }
    avanzar('interes')
  }

  async function enviar() {
    agregar('usuario', 'Sí, envialo')
    setPaso('enviando')
    setEscribiendo(true)
    try {
      const resultado = await enviarConsulta(datos.current)
      setEscribiendo(false)
      setSaludar((n) => n + 1)
      decir(resultado.demo ? ['Demo completada. No se envió ni se guardó tu consulta.'] : [
        `¡Listo, ${datos.current.nombre}! Ya le pasé tu consulta al equipo.`,
        'Te escriben en los próximos días al dato que me dejaste. Gracias por sumarte.',
      ], 'listo')
    } catch {
      setEscribiendo(false)
      decir(['Uy, no pude enviarlo porque falló la conexión. ¿Probamos de nuevo en un ratito?'], 'error')
    }
  }

  function corregir() {
    agregar('usuario', 'Quiero corregir algo')
    datos.current = VACIO
    setElegidos([])
    decir(['Dale, arrancamos de nuevo.', PASOS.nombre.pregunta()], 'nombre')
  }

  const actual = PASOS[paso]
  const modoRobot =
    paso === 'listo'
      ? 'contento'
      : paso === 'error'
        ? 'alerta'
        : escribiendo
          ? 'pensando'
          : hablando
            ? 'hablando'
            : texto
              ? 'escuchando'
              : 'reposo'

  const linkWhatsapp = CONTACTO.whatsapp ? `https://wa.me/${CONTACTO.whatsapp}` : null
  const linkEmail = CONTACTO.email ? `mailto:${CONTACTO.email}` : null

  return (
    <section id="contacto" className="seccion contacto">
      <div className="contenedor contacto-grilla">
        <div className="contacto-lateral">
          <h2 className="titulo">Sumá tu campo a las primeras pruebas.</h2>
          <p className="bajada">Charlá con Agrobot: te hace unas preguntas y le pasa tus datos al equipo.</p>
          <AgrobotRobot modo={modoRobot} reducido={reducido} saludar={saludar} />
          {(linkWhatsapp || linkEmail) && (
            <ul className="contacto-canales">
              {linkWhatsapp && <li><a href={linkWhatsapp}>{CONTACTO.whatsappVisible}</a></li>}
              {linkEmail && <li><a href={linkEmail}>{CONTACTO.emailVisible}</a></li>}
            </ul>
          )}
        </div>

        <div className="ventana contacto-chat" ref={ventanaRef}>
          <div className="ventana-barra">
            <span className="ventana-titulo">
              <span className="ventana-avatar" aria-hidden="true" />
              Agrobot
            </span>
            <span className="ventana-campo">En línea</span>
          </div>

          <div className="ventana-chat" ref={chatRef} role="log" aria-live="polite" aria-label="Charla con Agrobot">
            {mensajes.map((m) =>
              typeof m.contenido === 'object' ? (
                <div key={m.id} className="msj msj-bot contacto-resumen">
                  <ul>{m.contenido.lineas.map((l) => <li key={l}>{l}</li>)}</ul>
                </div>
              ) : (
                <p key={m.id} className={`msj ${m.de === 'bot' ? 'msj-bot' : 'msj-usuario'}`}>
                  {m.contenido}
                </p>
              ),
            )}
            {escribiendo && (
              <p className="msj msj-bot pensando" aria-label="Agrobot está escribiendo">
                <span />
                <span />
                <span />
              </p>
            )}
          </div>

          <div className="contacto-respuestas">
            {actual?.saltar && (
              <div className="contacto-opciones">
                <button type="button" className="contacto-opcion" onClick={saltear}>{actual.saltar}</button>
              </div>
            )}

            {actual?.tipo === 'opciones' && (
              <div className="contacto-opciones" role="group" aria-label="Qué te interesa">
                {INTERESES.map((i) => (
                  <button
                    key={i}
                    type="button"
                    className="contacto-opcion"
                    aria-pressed={elegidos.includes(i)}
                    onClick={() => setElegidos((e) => (e.includes(i) ? e.filter((x) => x !== i) : [...e, i]))}
                  >
                    {i}
                  </button>
                ))}
                <button type="button" className="contacto-opcion principal" onClick={confirmarIntereses}>
                  {elegidos.length ? 'Listo' : 'Todavía no sé'}
                </button>
              </div>
            )}

            {actual?.tipo === 'confirmar' && (
              <div className="contacto-opciones">
                <button type="button" className="contacto-opcion principal" onClick={enviar}>Sí, envialo ↗</button>
                <button type="button" className="contacto-opcion" onClick={corregir}>Quiero corregir algo</button>
              </div>
            )}

            {actual?.tipo === 'reintentar' && (
              <div className="contacto-opciones">
                <button type="button" className="contacto-opcion principal" onClick={enviar}>Probar de nuevo</button>
              </div>
            )}

            {actual?.tipo === 'reiniciar' && (
              <div className="contacto-opciones">
                <button type="button" className="contacto-opcion" onClick={empezar}>Enviar otra consulta</button>
              </div>
            )}
          </div>

          <form className="ventana-input contacto-input" onSubmit={responderTexto}>
            <label htmlFor="contacto-texto" className="solo-lectores">Tu respuesta</label>
            <input
              id="contacto-texto"
              ref={inputRef}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder={actual?.tipo === 'texto' ? actual.placeholder : 'Elegí una opción de arriba'}
              autoComplete={actual?.autoComplete ?? 'off'}
              disabled={actual?.tipo !== 'texto'}
            />
            <button
              type="submit"
              className={`ventana-enviar ${texto.trim() ? 'activo' : ''}`}
              disabled={actual?.tipo !== 'texto'}
              aria-label="Enviar respuesta"
            >
              <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                <path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
