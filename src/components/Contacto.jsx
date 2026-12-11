import { useState } from 'react'
import { enviarConsulta } from '../services/api.js'
import { CONTACTO } from '../data/contenido.js'
import './Contacto.css'

const INTERESES = ['Estaca de humedad', 'Collar para ganado', 'Gestión de campañas', 'Agrobot']

const VACIO = { nombre: '', contacto: '', zona: '', mensaje: '', interes: [] }

function validar(campo, valor) {
  if (campo === 'nombre' && !valor.trim()) return 'Escribí tu nombre para saber cómo llamarte.'
  if (campo === 'contacto') {
    const v = valor.trim()
    if (!v) return 'Dejanos un email o un WhatsApp para responderte.'
    const esEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
    const esTel = /^[+\d][\d\s-]{7,}$/.test(v)
    if (!esEmail && !esTel) return 'Revisá el dato: tiene que ser un email o un número con código de área.'
  }
  return ''
}

export default function Contacto() {
  const [datos, setDatos] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [estado, setEstado] = useState('editando') // editando | enviando | enviado | error

  const cambiar = (campo) => (e) => {
    const valor = e.target.value
    setDatos((d) => ({ ...d, [campo]: valor }))
    if (errores[campo] && !validar(campo, valor)) setErrores((er) => ({ ...er, [campo]: '' }))
  }

  const alSalir = (campo) => () => setErrores((er) => ({ ...er, [campo]: validar(campo, datos[campo]) }))

  const alternarInteres = (i) =>
    setDatos((d) => ({ ...d, interes: d.interes.includes(i) ? d.interes.filter((x) => x !== i) : [...d.interes, i] }))

  async function enviar(e) {
    e.preventDefault()
    const nuevos = { nombre: validar('nombre', datos.nombre), contacto: validar('contacto', datos.contacto) }
    setErrores(nuevos)
    const primero = Object.keys(nuevos).find((k) => nuevos[k])
    if (primero) {
      document.getElementById(`c-${primero}`)?.focus()
      return
    }
    setEstado('enviando')
    try {
      await enviarConsulta(datos)
      setEstado('enviado')
      setDatos(VACIO)
    } catch {
      setEstado('error')
    }
  }

  const linkWhatsapp = CONTACTO.whatsapp ? `https://wa.me/${CONTACTO.whatsapp}` : null
  const linkEmail = CONTACTO.email ? `mailto:${CONTACTO.email}` : null

  return (
    <section id="contacto" className="seccion contacto">
      <div className="contenedor contacto-grilla">
        <div>
          <h2 className="titulo">Sumá tu campo a las primeras pruebas.</h2>
          <p className="bajada">
            Contanos qué producís y dónde. Te escribimos para ver cómo encaja BITTI en tu campo.
          </p>
          <ul className="contacto-canales">
            <li>
              {linkWhatsapp ? <a href={linkWhatsapp}>{CONTACTO.whatsappVisible}</a> : <span>{CONTACTO.whatsappVisible}</span>}
            </li>
            <li>{linkEmail ? <a href={linkEmail}>{CONTACTO.emailVisible}</a> : <span>{CONTACTO.emailVisible}</span>}</li>
          </ul>
        </div>

        {estado === 'enviado' ? (
          <div className="contacto-listo" role="status">
            <h3>Recibimos tu consulta.</h3>
            <p>Te escribimos en los próximos días al dato que nos dejaste.</p>
            <button className="boton boton-secundario" onClick={() => setEstado('editando')}>
              Enviar otra consulta
            </button>
          </div>
        ) : (
          <form className="formulario" onSubmit={enviar} noValidate>
            <div className="campo">
              <label htmlFor="c-nombre">Nombre</label>
              <input
                id="c-nombre"
                autoComplete="name"
                value={datos.nombre}
                onChange={cambiar('nombre')}
                onBlur={alSalir('nombre')}
                aria-invalid={Boolean(errores.nombre)}
                aria-describedby={errores.nombre ? 'e-nombre' : undefined}
              />
              {errores.nombre && <p id="e-nombre" className="campo-error">{errores.nombre}</p>}
            </div>

            <div className="campo">
              <label htmlFor="c-contacto">Email o WhatsApp</label>
              <input
                id="c-contacto"
                autoComplete="email"
                value={datos.contacto}
                onChange={cambiar('contacto')}
                onBlur={alSalir('contacto')}
                aria-invalid={Boolean(errores.contacto)}
                aria-describedby={errores.contacto ? 'e-contacto' : undefined}
              />
              {errores.contacto && <p id="e-contacto" className="campo-error">{errores.contacto}</p>}
            </div>

            <div className="campo">
              <label htmlFor="c-zona">
                Localidad del campo <span className="opcional">(opcional)</span>
              </label>
              <input id="c-zona" placeholder="Ej.: Pergamino, Buenos Aires" value={datos.zona} onChange={cambiar('zona')} />
            </div>

            <fieldset className="campo">
              <legend>
                Qué te interesa <span className="opcional">(opcional)</span>
              </legend>
              <div className="chips">
                {INTERESES.map((i) => (
                  <label key={i} className="chip">
                    <input type="checkbox" checked={datos.interes.includes(i)} onChange={() => alternarInteres(i)} />
                    <span>{i}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="campo">
              <label htmlFor="c-mensaje">
                Contanos de tu campo <span className="opcional">(opcional)</span>
              </label>
              <textarea id="c-mensaje" rows="4" value={datos.mensaje} onChange={cambiar('mensaje')} />
            </div>

            {estado === 'error' && (
              <p className="campo-error" role="alert">
                No pudimos enviar la consulta porque falló la conexión. Probá de nuevo en unos minutos.
              </p>
            )}

            <button className="boton formulario-enviar" type="submit" disabled={estado === 'enviando'}>
              {estado === 'enviando' ? 'Enviando consulta…' : 'Enviar consulta'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
