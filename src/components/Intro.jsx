import FondoLotes from './FondoLotes.jsx'
import './Intro.css'

// Primer pantallazo: el logo se arma en el centro (lo dibuja el Encabezado, que es quien lo hace viajar).
// Detrás, la grilla de lotes aparece en onda cuando el logo termina de armarse.
export default function Intro() {
  return (
    <section id="inicio" className="intro">
      <FondoLotes />
      <h1 className="solo-lectores">BITTI: tu campo, desde donde estés</h1>
    </section>
  )
}
