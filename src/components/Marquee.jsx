import LogoMark from './LogoMark.jsx'
import './Marquee.css'

const FRASE = 'Tu campo, desde donde estés'

export default function Marquee() {
  const items = Array.from({ length: 6 })
  return (
    <div className="marquee" role="img" aria-label={FRASE}>
      <div className="marquee-pista" aria-hidden="true">
        {[0, 1].map((copia) => (
          <div className="marquee-grupo" key={copia}>
            {items.map((_, i) => (
              <span className="marquee-item" key={i}>
                {FRASE}
                <LogoMark className="marquee-logo" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
