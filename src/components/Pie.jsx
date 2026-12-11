import LogoMark from './LogoMark.jsx'
import './Pie.css'

export default function Pie() {
  return (
    <footer className="pie">
      <div className="contenedor pie-fila">
        <span className="pie-marca">
          <LogoMark className="pie-logo" />
          bitti
        </span>
        <p className="nota">Tu campo, desde donde estés. © {new Date().getFullYear()} BITTI</p>
      </div>
    </footer>
  )
}
