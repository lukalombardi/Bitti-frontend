import { useEffect, useRef, useState } from 'react'
import LogoMark from './LogoMark.jsx'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import './Encabezado.css'

const LINKS = [
  { href: '#como-funciona', texto: 'Cómo funciona' },
  { href: '#campos', texto: 'Tus campos' },
  { href: '#dispositivos', texto: 'Dispositivos' },
  { href: '#agrobot', texto: 'Agrobot' },
  { href: '#nosotros', texto: 'Nosotros' },
]
export default function Encabezado() {
  const reducido = useReducedMotion()
  const [abierto, setAbierto] = useState(false)
  const [desplazado, setDesplazado] = useState(false)
  const progreso = useRef(null)
  const menu = useRef(null)
  useEffect(() => {
    let frame = 0
    const actualizar = () => {
      frame = 0
      setDesplazado(window.scrollY > 24)
      const total = document.documentElement.scrollHeight - window.innerHeight
      if (progreso.current) progreso.current.style.transform = `scaleX(${total > 0 ? window.scrollY / total : 0})`
    }
    const pedir = () => { if (!frame) frame = requestAnimationFrame(actualizar) }
    actualizar()
    window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', pedir)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', pedir)
    }
  }, [])
  useEffect(() => {
    if (!abierto) return
    const cerrar = (e) => { if (e.key === 'Escape') { setAbierto(false); menu.current?.focus() } }
    const mq = window.matchMedia('(min-width: 961px)')
    const cambiar = () => { if (mq.matches) setAbierto(false) }
    window.addEventListener('keydown', cerrar)
    mq.addEventListener('change', cambiar)
    return () => { window.removeEventListener('keydown', cerrar); mq.removeEventListener('change', cambiar) }
  }, [abierto])
  return (
    <header className={`encabezado ${desplazado ? 'desplazado' : ''} ${abierto ? 'menu-abierto' : ''}`}>
      <div className="contenedor encabezado-fila">
        <a className="encabezado-home" href="#inicio" aria-label="BITTI, volver al inicio" onClick={() => setAbierto(false)}>
          <LogoMark animar={!reducido} className="encabezado-logo" />
          <span className="header-nombre" aria-hidden="true">b<span className="i">ı</span>tt<span className="i">ı</span></span>
        </a>
        <button ref={menu} type="button" className="menu-toggle" aria-expanded={abierto} aria-controls="navegacion" onClick={() => setAbierto(!abierto)}>
          <span>{abierto ? 'Cerrar' : 'Menú'}</span><span className="menu-lineas" aria-hidden="true"><i /><i /></span>
        </button>
        <nav id="navegacion" className="encabezado-nav" aria-label="Secciones">
          <ul>{LINKS.map((l) => <li key={l.href}><a href={l.href} onClick={() => setAbierto(false)}>{l.texto}</a></li>)}</ul>
          <a className="boton encabezado-cta" href="#contacto" onClick={() => setAbierto(false)}>Sumate a las pruebas <span aria-hidden="true">↗</span></a>
        </nav>
      </div>
      <div className="lectura-progreso" ref={progreso} aria-hidden="true" />
    </header>
  )
}
