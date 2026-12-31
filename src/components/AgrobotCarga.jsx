import { useEffect, useState } from 'react'
import { CARGAS } from '../data/agrobot.js'
import { conMarcas, PorPalabras } from './AgrobotVuelo.jsx'

// Modo Cargar de la demo del Agrobot: le contás qué hiciste (escrito o por audio), las palabras que importan
// viajan a la hoja de carga del robot y Agrobot completa el resto con los datos de tu campo.
// La guarda recién cuando confirmás. Es el Agrobot transaccional del prototipo, en versión demo.
// useCarga lleva la conversación paso a paso; MensajesCarga, EntradaCarga y HojaCarga la dibujan.

const VEL_TIPEO = 34 // ms por letra
const VEL_PALABRA = 55 // ms por palabra
const VEL_MARCA = 190 // ms entre cada palabra que se marca en tu mensaje
export const PASO_VUELO = 320 // ms entre cada palabra que sale volando
export const PASOS_EN_VUELO = 2 // cada palabra tarda dos pasos en llegar a la hoja
const VEL_COMPLETA = 520 // ms entre cada renglón que completa Agrobot
const PAUSA_LECTURA = 5600 // ms con la conversación terminada antes de pasar a la siguiente
const ESPERA_CONFIRMAR = 2800 // ms que espera antes de "tocar" Confirmar solo (si no estás encima del chat)
const SEG_AUDIO = 380 // ms por cada segundo de audio grabado (la grabación de la demo va acelerada)

const vacio = { paso: 0, fase: 'espera', letras: 0, palabras: 0, segundos: 0, tic: 0, resultado: null }

// Fase con la que arranca cada tipo de paso
function faseInicial(paso) {
  if (!paso) return 'listo'
  if (paso.de === 'usuario') return paso.audio ? 'grabando' : 'escribiendo'
  return paso.completa ? 'completando' : 'pensando'
}

// Estado final de una conversación (para movimiento reducido)
function completo(ejemplo) {
  return { ...vacio, paso: ejemplo.pasos.length - 1, fase: 'listo', resultado: 'guardada' }
}

// Cuántas palabras ya salieron volando en el ejemplo (contando los mensajes anteriores)
function contarVuelos(ejemplo, { paso, fase, tic }) {
  let n = 0
  ejemplo.pasos.forEach((p, j) => {
    if (!p.marcas || j > paso) return
    if (j < paso) n += p.marcas.length
    else if (fase === 'viajando') n += Math.min(tic, p.marcas.length)
  })
  return n
}

// Cómo está cada renglón de la hoja: vacío, falta, lo dijiste vos o lo completó Agrobot
function armarHoja(ejemplo, { paso, fase, tic, resultado }) {
  const filas = ejemplo.hoja.map((f) => ({ ...f, vos: false, campo: false, pedida: false }))
  const fila = (id) => filas.find((f) => f.id === id)
  ejemplo.pasos.forEach((p, j) => {
    if (j > paso) return
    const actual = j === paso
    if (p.marcas) {
      const llegadas = !actual ? p.marcas.length : fase === 'viajando' ? Math.max(0, Math.min(tic - PASOS_EN_VUELO, p.marcas.length)) : 0
      p.marcas.slice(0, llegadas).forEach(([, id]) => (fila(id).vos = true))
    }
    if (p.completa) {
      const hechas = actual && fase === 'completando' ? Math.min(tic, p.completa.length) : p.completa.length
      p.completa.slice(0, hechas).forEach((id) => (fila(id).campo = true))
    }
    if (p.faltan && (!actual || fase !== 'completando')) p.faltan.forEach((id) => (fila(id).pedida = true))
  })
  const vista = filas.map((f) => {
    const lleno = f.vos || (f.campo && !f.extra)
    return {
      ...f,
      lleno,
      origen: f.vos ? 'vos' : 'campo',
      conExtra: Boolean(f.extra && f.campo && lleno),
      falta: f.pedida && !lleno,
    }
  })
  const abierta = paso > 0 || fase === 'marcando' || fase === 'viajando'
  return { filas: vista, abierta, resultado }
}

export function useCarga({ activo, visible, pausado, reducido }) {
  const [indice, setIndice] = useState(0)
  const [vuelta, setVuelta] = useState(0) // sube cada vez que arranca un ejemplo
  const [estado, setEstado] = useState(vacio)
  const ejemplo = CARGAS[indice]
  const paso = ejemplo.pasos[estado.paso]
  const { fase } = estado

  const poner = (cambios) => setEstado((e) => ({ ...e, ...cambios }))
  const sumar = () => setEstado((e) => ({ ...e, tic: e.tic + 1 }))
  const siguientePaso = () =>
    setEstado((e) => {
      const n = e.paso + 1
      return { ...e, paso: n, fase: faseInicial(ejemplo.pasos[n]), letras: 0, palabras: 0, segundos: 0, tic: 0 }
    })

  function irA(i) {
    setIndice(i)
    setVuelta((v) => v + 1)
    setEstado(reducido ? completo(CARGAS[i]) : vacio)
  }

  useEffect(() => {
    if (reducido) {
      setEstado((e) => (e.fase === 'listo' ? e : completo(ejemplo)))
      return
    }
    if (!activo || !visible) return
    let timer
    const despues = (ms, fn) => {
      timer = setTimeout(fn, ms)
    }
    const palabrasDe = (texto) => texto.split(' ').length
    const { tic } = estado

    switch (fase) {
      case 'espera':
        despues(500, () => poner({ fase: faseInicial(ejemplo.pasos[0]) }))
        break
      case 'escribiendo':
        if (estado.letras < paso.texto.length) despues(VEL_TIPEO, () => setEstado((e) => ({ ...e, letras: e.letras + 1 })))
        else despues(420, () => poner({ fase: 'enviado' }))
        break
      case 'grabando':
        if (estado.segundos < paso.audio.segundos) despues(SEG_AUDIO, () => setEstado((e) => ({ ...e, segundos: e.segundos + 1 })))
        else despues(300, () => poner({ fase: 'transcribiendo' }))
        break
      case 'transcribiendo':
        despues(1000, () => poner({ fase: 'transcripcion' }))
        break
      case 'transcripcion':
        if (estado.palabras < palabrasDe(paso.audio.texto)) despues(VEL_PALABRA, () => setEstado((e) => ({ ...e, palabras: e.palabras + 1 })))
        else despues(350, () => poner({ fase: 'marcando', tic: 0 }))
        break
      case 'enviado':
        despues(350, () => poner({ fase: 'marcando', tic: 0 }))
        break
      // Agrobot entiende tu mensaje: se marcan las palabras que importan, una por una
      case 'marcando':
        if (tic < paso.marcas.length) despues(tic ? VEL_MARCA : 260, sumar)
        else despues(320, () => poner({ fase: 'viajando', tic: 0 }))
        break
      // y cada una viaja a su renglón de la hoja
      case 'viajando':
        if (tic < paso.marcas.length + PASOS_EN_VUELO) despues(tic ? PASO_VUELO : 60, sumar)
        else despues(220, siguientePaso)
        break
      // Agrobot completa lo que sale de tu campo: superficie, totales, stock
      case 'completando':
        if (tic < paso.completa.length) despues(tic ? VEL_COMPLETA : 300, sumar)
        else despues(380, () => poner({ fase: 'respondiendo' }))
        break
      case 'pensando':
        // Después de confirmar, la respuesta final sale enseguida
        despues(estado.resultado ? 250 : 900, () => poner({ fase: 'respondiendo' }))
        break
      case 'respondiendo':
        if (estado.palabras < palabrasDe(paso.texto)) despues(VEL_PALABRA, () => setEstado((e) => ({ ...e, palabras: e.palabras + 1 })))
        else if (paso.confirmar) despues(250, () => poner({ fase: 'esperando' }))
        else if (paso.faltan) despues(250, () => poner({ fase: 'preguntando' }))
        else despues(200, () => poner({ fase: 'listo' }))
        break
      case 'preguntando':
        despues(2300, siguientePaso)
        break
      case 'esperando':
        // Si estás encima del chat te da más tiempo para tocar Confirmar o Cancelar vos
        despues(pausado ? ESPERA_CONFIRMAR * 3 : ESPERA_CONFIRMAR, () => poner({ fase: 'confirmando' }))
        break
      case 'confirmando':
        despues(450, () => poner({ resultado: 'guardada', fase: 'sellando' }))
        break
      // El sello cae sobre la hoja
      case 'sellando':
        despues(1000, siguientePaso)
        break
      case 'descartando':
        despues(450, () => poner({ resultado: 'descartada', fase: 'listo' }))
        break
      case 'listo':
        if (!pausado) despues(PAUSA_LECTURA, () => irA((indice + 1) % CARGAS.length))
        break
      default:
        break
    }
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado, activo, visible, pausado, reducido, indice])

  const puedeResponder = fase === 'esperando'
  const confirmar = () => puedeResponder && poner({ fase: 'confirmando' })
  const cancelar = () => puedeResponder && poner({ fase: 'descartando' })

  // Gesto del robot
  let modoRobot = {
    escribiendo: 'escuchando',
    grabando: 'escuchando',
    enviado: 'escuchando',
    transcripcion: 'escuchando',
    transcribiendo: 'transcribiendo',
    marcando: 'entendiendo',
    viajando: 'anotando',
    completando: 'anotando',
    pensando: 'pensando',
    respondiendo: 'hablando',
    preguntando: 'preguntando',
    esperando: 'esperando',
    confirmando: 'esperando',
    descartando: 'esperando',
  }[fase] ?? 'atento'
  if (estado.resultado === 'guardada') modoRobot = 'guardado'
  if (estado.resultado === 'descartada') modoRobot = 'descartado'

  const vista = armarHoja(ejemplo, estado)
  // Hoja del portapapeles 3D del robot (se ve cuando la hoja grande está cerrada)
  const hoja = estado.resultado === 'guardada' ? 'firmada' : vista.filas.some((f) => f.lleno) && estado.resultado !== 'descartada' ? 'escrita' : 'vacia'

  return {
    indice,
    vuelta,
    ejemplo,
    estado,
    irA,
    confirmar,
    cancelar,
    modoRobot,
    hoja,
    vista,
    vuelos: contarVuelos(ejemplo, estado),
    ejemplos: CARGAS,
    pausaLectura: PAUSA_LECTURA,
  }
}

// La palabra número k del ejemplo que viaja a la hoja: en qué mensaje está y a qué renglón va
export function vueloDeCarga(ejemplo, k) {
  let n = 0
  for (const [j, p] of ejemplo.pasos.entries()) {
    if (!p.marcas) continue
    if (k < n + p.marcas.length) {
      const [palabras, fila] = p.marcas[k - n]
      return { paso: j, marca: k - n, palabras, fila }
    }
    n += p.marcas.length
  }
  return null
}

// ---------- Dibujo ----------

// Alturas fijas de la onda del audio (0..1), para que siempre se vea igual
const ONDA = [0.35, 0.6, 0.9, 0.55, 0.75, 1, 0.65, 0.4, 0.7, 0.95, 0.6, 0.3, 0.5, 0.85, 0.7, 0.45, 0.8, 0.6, 0.35, 0.55, 0.9, 0.5, 0.3, 0.45]

function Onda({ viva = false }) {
  return (
    <span className={`onda${viva ? ' viva' : ''}`} aria-hidden="true">
      {ONDA.map((h, i) => (
        <i key={i} style={{ '--h': h, '--i': i }} />
      ))}
    </span>
  )
}

const tiempo = (s) => `0:${String(s).padStart(2, '0')}`

// Las palabras que Agrobot entendió quedan marcadas en tu mensaje
function marcasDe(p, j, { paso, fase, tic }) {
  const actual = j === paso
  const marcadas = !actual ? p.marcas.length : fase === 'marcando' ? tic : fase === 'viajando' ? p.marcas.length : 0
  return (k) => ({
    className: `marca-palabra${k < marcadas ? ' marcada' : ''}`,
    'data-marca': `${j}-${k}`,
  })
}

// Mientras Agrobot escribe, los botones ya ocupan su lugar (ocultos), así el globo no crece al final
function Acciones({ estadoCarga, fase, pausado, oculta, onConfirmar, onCancelar }) {
  if (estadoCarga !== 'pendiente')
    return <p className={`msj-respuesta ${estadoCarga}`}>{estadoCarga === 'guardada' ? 'Confirmaste' : 'Cancelaste'}</p>
  const ocupado = oculta || fase === 'confirmando' || fase === 'descartando'
  return (
    <div className={`carga-acciones${oculta ? ' oculta' : ''}`}>
      <button
        type="button"
        className={`carga-boton confirmar${fase === 'confirmando' ? ' pulsado' : ''}${fase === 'esperando' && pausado ? ' invita' : ''}`}
        onClick={onConfirmar}
        disabled={ocupado}
      >
        <IconoTilde /> Confirmar
      </button>
      <button type="button" className={`carga-boton cancelar${fase === 'descartando' ? ' pulsado' : ''}`} onClick={onCancelar} disabled={ocupado}>
        Cancelar
      </button>
    </div>
  )
}

// Mientras las palabras viajan y Agrobot completa la hoja
function Anotando() {
  return (
    <p className="msj msj-bot msj-anotando">
      <IconoLapiz />
      Anotando en la hoja
    </p>
  )
}

export function MensajesCarga({ carga, pausado }) {
  const { ejemplo, estado, confirmar, cancelar } = carga
  const { fase } = estado
  const salida = []

  for (let i = 0; i <= estado.paso && i < ejemplo.pasos.length; i++) {
    const p = ejemplo.pasos[i]
    const actual = i === estado.paso
    const clave = `${ejemplo.id}-${i}`

    if (p.de === 'usuario' && p.texto) {
      if (actual && (fase === 'escribiendo' || fase === 'espera')) continue
      salida.push(
        <p className="msj msj-usuario" key={clave}>
          {conMarcas(p.texto, p.marcas, { props: marcasDe(p, i, estado) })}
        </p>,
      )
      if (actual && fase === 'viajando') salida.push(<Anotando key={`${ejemplo.id}-${i + 1}-anotando`} />)
    } else if (p.de === 'usuario' && p.audio) {
      if (actual && (fase === 'grabando' || fase === 'espera')) continue
      const enTranscripcion = actual && fase === 'transcripcion'
      salida.push(
        <div className="msj msj-usuario msj-audio" key={clave}>
          <span className="audio-fila">
            <span className="audio-play" aria-hidden="true">
              <svg viewBox="0 0 16 16" width="12" height="12">
                <path d="M4 2.5v11l9-5.5Z" fill="currentColor" />
              </svg>
            </span>
            <Onda />
            <span className="audio-dur">{tiempo(p.audio.segundos)}</span>
          </span>
          {actual && fase === 'transcribiendo' ? (
            <span className="audio-texto transcribiendo">Transcribiendo el audio…</span>
          ) : (
            <span className="audio-texto">
              “
              {enTranscripcion
                ? <PorPalabras texto={p.audio.texto} palabras={estado.palabras} />
                : conMarcas(p.audio.texto, p.marcas, { props: marcasDe(p, i, estado) })}
              ”
            </span>
          )}
        </div>,
      )
      if (actual && fase === 'viajando') salida.push(<Anotando key={`${ejemplo.id}-${i + 1}-anotando`} />)
    } else if (p.de === 'bot') {
      if (actual && fase === 'completando') {
        salida.push(<Anotando key={`${ejemplo.id}-${i}-anotando`} />)
        continue
      }
      if (actual && fase === 'pensando') {
        salida.push(
          <p className="msj msj-bot pensando" aria-label="Agrobot está escribiendo" key={clave}>
            <span />
            <span />
            <span />
          </p>,
        )
        continue
      }
      const escribiendo = actual && fase === 'respondiendo'
      const texto = escribiendo ? <PorPalabras texto={p.texto} palabras={estado.palabras} /> : p.texto
      const estadoCarga = estado.resultado === 'guardada' ? 'guardada' : estado.resultado === 'descartada' ? 'descartada' : 'pendiente'
      salida.push(
        <div className={`msj msj-bot${p.hecho ? ' msj-hecho' : ''}`} key={clave}>
          <p>
            {p.hecho && (
              <span className={`msj-tilde${escribiendo ? ' oculta' : ''}`} aria-hidden="true">
                <IconoTilde />
              </span>
            )}
            {texto}
          </p>
          {p.confirmar && (
            <Acciones
              estadoCarga={estadoCarga}
              fase={fase}
              pausado={pausado}
              oculta={escribiendo}
              onConfirmar={confirmar}
              onCancelar={cancelar}
            />
          )}
        </div>,
      )
    }
  }

  if (estado.resultado === 'descartada') {
    salida.push(
      <p className="msj msj-bot" key={`${ejemplo.id}-descartada`}>
        Listo, la descarté. No se guardó nada.
      </p>,
    )
  }
  return salida
}

// La hoja de carga: el papel del portapapeles del robot, en grande. Cada renglón espera su dato;
// lo que dijiste se escribe en tinta oscura y lo que completó Agrobot, en verde.
export function HojaCarga({ carga }) {
  const { vista, ejemplo, estado } = carga
  const { filas, abierta, resultado } = vista
  const sellando = estado.fase === 'sellando'
  return (
    <div
      className={`hoja${abierta ? ' abierta' : ''}${resultado ? ` hoja-${resultado}` : ''}`}
      role="group"
      aria-label="Hoja de carga"
      aria-hidden={!abierta}
    >
      <span className="hoja-broche" aria-hidden="true" />
      <div className="hoja-papel" key={`${ejemplo.id}-${carga.vuelta}`}>
        <div className="hoja-cabecera">
          <strong>Hoja de carga</strong>
          <span className="hoja-campo">La Esperanza</span>
          <span className="hoja-leyenda" aria-hidden="true">
            <span className="de-vos">Vos</span>
            <span className="de-campo">Agrobot</span>
          </span>
        </div>
        <dl className="hoja-filas">
          {filas.map((f) => (
            <div key={f.id} className={`hoja-fila${f.lleno ? ` llena de-${f.origen}` : ''}${f.falta ? ' falta' : ''}`}>
              <dt>{f.dato}</dt>
              <dd data-fila={f.id}>
                {f.lleno && <span className="hoja-tinta">{f.valor}</span>}
                {f.conExtra && <span className="hoja-extra">{f.extra}</span>}
                {f.falta && <span className="hoja-falta">Falta</span>}
                {f.lleno && f.cuenta && <span className="hoja-cuenta">{f.cuenta}</span>}
              </dd>
            </div>
          ))}
        </dl>
        <p className="hoja-pie">
          <span className="de-vos">Lo que dijiste</span>
          <span className="de-campo">Lo que completó Agrobot</span>
        </p>
        {resultado === 'guardada' && (
          <span className={`hoja-sello${sellando ? ' cae' : ''}`}>
            <IconoTilde />
            <span className="hoja-sello-texto">Guardada</span>
          </span>
        )}
        {resultado === 'descartada' && (
          <span className="hoja-sello descartada">
            <IconoCruz />
            <span className="hoja-sello-texto">Descartada</span>
          </span>
        )}
      </div>
    </div>
  )
}

// Barra de entrada: muestra lo que se escribe o la grabación del audio
export function EntradaCarga({ carga, placeholder }) {
  const { estado } = carga
  const paso = carga.ejemplo.pasos[estado.paso]
  const escribiendo = estado.fase === 'escribiendo'
  const grabando = estado.fase === 'grabando'
  const texto = escribiendo ? paso.texto.slice(0, estado.letras) : ''
  return (
    <div className="ventana-input" aria-hidden="true">
      {grabando ? (
        <span className="ventana-texto grabando">
          <span className="punto-rec" />
          {tiempo(estado.segundos)}
          <Onda viva />
        </span>
      ) : (
        <span className={`ventana-texto ${texto ? '' : 'vacio'}`}>
          {texto || placeholder}
          {escribiendo && <span className="cursor" />}
        </span>
      )}
      <span className={`ventana-mic${grabando ? ' activo' : ''}`}>
        <IconoMicrofono />
      </span>
      <span className={`ventana-enviar ${escribiendo && estado.letras === paso.texto.length ? 'activo' : ''}`}>
        <svg viewBox="0 0 20 20" width="18" height="18">
          <path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  )
}

// ---------- Íconos (los mismos del interruptor del prototipo) ----------

// Consultar: dos burbujas de conversación
export function IconoConversacion() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3.5H6a3 3 0 0 0-3 3v4a3 3 0 0 0 3 3v3l3.5-3H14a3 3 0 0 0 3-3v-4a3 3 0 0 0-3-3Z" />
      <path d="M20 9.2a2.8 2.8 0 0 1 1.2 2.3V15a3 3 0 0 1-3 3v3l-3.5-3H12" />
    </svg>
  )
}

// Cargar: libreta de tareas, a juego con el portapapeles del robot
export function IconoLibreta() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4.5" y="4.5" width="15" height="16.5" rx="2.5" />
      <path d="M9 2.5v4M15 2.5v4M8.5 11.8l2.2 2.2 4.6-4.6M8.5 17.3h7" />
    </svg>
  )
}

function IconoTilde() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  )
}

function IconoMicrofono() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </svg>
  )
}

function IconoCruz() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
    </svg>
  )
}

function IconoLapiz() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20l1.2-4.6L15.6 5a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8Z" />
      <path d="M13.5 7.2l3.3 3.3" />
    </svg>
  )
}
