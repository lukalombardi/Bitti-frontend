import { useLayoutEffect } from 'react'
import Encabezado from './components/Encabezado.jsx'
import Intro from './components/Intro.jsx'
import Agrobot from './components/Agrobot.jsx'
import Marquee from './components/Marquee.jsx'
import ComoFunciona from './components/ComoFunciona.jsx'
import MapaArgentina from './components/mapa3d/MapaArgentina.jsx'
import Equipos from './components/equipos/Equipos.jsx'
import Gestion from './components/Gestion.jsx'
import Nosotros from './components/Nosotros.jsx'
import Faq from './components/Faq.jsx'
import Contacto from './components/Contacto.jsx'
import Pie from './components/Pie.jsx'
import FondoVivo from './components/fondo/FondoVivo.jsx'
import Splash from './components/Splash.jsx'
import { useScrollReveal } from './hooks/useScrollReveal.js'

export default function App() {
  useScrollReveal()
  // Muestra la página recién cuando el logo de entrada ya está montado (ver index.html).
  useLayoutEffect(() => { document.documentElement.classList.remove('precarga') }, [])
  return (
    <>
      <a className="saltar" href="#contenido">
        Ir al contenido
      </a>
      <Splash />
      <FondoVivo />
      <Encabezado />
      <main id="contenido">
        <Intro />
        <Agrobot />
        <Marquee />
        <ComoFunciona />
        <MapaArgentina />
        <Equipos />
        <Gestion />
        <Nosotros />
        <Faq />
        <Contacto />
      </main>
      <Pie />
    </>
  )
}
