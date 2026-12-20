import { useState } from 'react'
import HeroLandscape from './hero3d/HeroLandscape.jsx'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import './Intro.css'

const VISTAS = {
  suelo: { nombre: 'Suelo', etiqueta: 'HUMEDAD DEL SUELO', valor: '32', unidad: '%', detalle: 'Lote norte · a 30 cm', icono: 'gota' },
  rodeo: { nombre: 'Rodeo', etiqueta: 'TU RODEO, CERCA', valor: '24', unidad: 'animales', detalle: 'Potrero sur · dentro del área', icono: 'pin' },
  red: { nombre: 'Conexión', etiqueta: 'DEL LOTE A TU CELULAR', valor: 'Radio', unidad: '', detalle: 'Sensores → estación → vos', icono: 'red' },
}
function Icono({ nombre, ...props }) {
  const caminos = { gota: 'M12 3S5 11 5 15a7 7 0 0 0 14 0c0-4-7-12-7-12Z', pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM12 8v4m-2-2h4', red: 'M3 8a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 4a4 4 0 0 1 6 0m-3 4h.01', flecha: 'M5 12h14m-6-6 6 6-6 6' }
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={caminos[nombre]} /></svg>
}
export default function Intro() {
  const [modo, setModo] = useState('suelo')
  const [pausado, setPausado] = useState(false)
  const reducido = useReducedMotion()
  const vista = VISTAS[modo]
  return (
    <section id="inicio" className="intro" aria-labelledby="intro-titulo">
      <div className="intro-reticula" aria-hidden="true" />
      <div className="contenedor intro-grilla">
        <div className="intro-texto">
          <p className="intro-eyebrow"><span /> TECNOLOGÍA CON LOS PIES EN LA TIERRA</p>
          <h1 id="intro-titulo">Tu campo,<br />desde donde<br /><em>estés.</em></h1>
          <p className="intro-descripcion">Con BITTI podés gestionar tus campañas agrícolas, ver la humedad del suelo y ubicar tu ganado con GPS.</p>
          <div className="intro-acciones">
            <a href="#campos" className="boton intro-cta">Explorá tu campo <Icono nombre="flecha" /></a>
            <a href="#como-funciona" className="intro-link">Así funciona <span aria-hidden="true">↗</span></a>
          </div>
          <p className="intro-invitacion"><span className="intro-semilla" aria-hidden="true">↗</span> Hecho para el campo. Pensado para vos.</p>
        </div>
        <div className={`intro-experiencia vista-${modo}`}>
          <div className="intro-escena-cabecera">
            <span className="intro-escena-indice">01 / UN CAMPO CONECTADO</span>
            {!reducido && <button type="button" className="intro-pausa" aria-label={pausado ? 'Reanudar animación del campo' : 'Pausar animación del campo'} aria-pressed={pausado} onClick={() => setPausado(!pausado)}>
              <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">{pausado ? <path d="m5 3 8 5-8 5Z" /> : <path d="M4 3h3v10H4zm5 0h3v10H9z" />}</svg>
            </button>}
          </div>
          <div className="intro-escena" role="img" aria-label="Maqueta ilustrativa de un campo con cultivos, ganado y sensores conectados a una estación BITTI">
            <div className="intro-orbita" aria-hidden="true" />
            <HeroLandscape paused={pausado} mode={modo} />
          </div>
          <div className="intro-conectado" aria-hidden="true"><span className="estado-punto" /> ESTACIÓN BITTI <Icono nombre="red" /></div>
          <div className="intro-lectura" key={modo} aria-live="polite" aria-atomic="true">
            <div className="intro-lectura-icono"><Icono nombre={vista.icono} /></div>
            <div><p className="intro-lectura-etiqueta">{vista.etiqueta}</p><p className="intro-lectura-valor">{vista.valor} <span>{vista.unidad}</span></p><p className="intro-lectura-detalle">{vista.detalle}</p></div>
            {modo === 'suelo' && <svg className="intro-sparkline" viewBox="0 0 76 36" width="76" height="36" aria-hidden="true"><path d="M1 31 12 24 22 27 33 14 44 18 55 9 65 12 75 3" fill="none" stroke="currentColor" strokeWidth="2" pathLength="1" /></svg>}
            {modo === 'rodeo' && <div className="intro-mini-rodeo" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <span key={i} style={{ '--i': i }} />)}</div>}
            {modo === 'red' && <div className="intro-mini-red" aria-hidden="true">{[0, 1, 2, 3].map((i) => <span key={i} style={{ '--i': i }} />)}</div>}
          </div>
          <div className="intro-selector" role="group" aria-label="Explorar el campo por categoría" style={{ '--activo': Object.keys(VISTAS).indexOf(modo) }}>
            <span className="intro-selector-indicador" aria-hidden="true" />
            {Object.entries(VISTAS).map(([id, v]) => <button type="button" key={id} aria-pressed={modo === id} onClick={() => setModo(id)}><Icono nombre={v.icono} />{v.nombre}</button>)}
          </div>
          <p className="intro-escena-nota">Vista ilustrativa · datos de ejemplo</p>
        </div>
      </div>
      <div className="contenedor intro-pie">
        <a href="#agrobot" className="intro-scroll"><span aria-hidden="true">↓</span> HAY MUCHO MÁS BAJO LA SUPERFICIE</a>
        <p>SUELO <span>/</span> GANADO <span>/</span> GESTIÓN</p>
      </div>
    </section>
  )
}
