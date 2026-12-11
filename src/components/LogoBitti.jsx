import { forwardRef } from 'react'
import { ESTADOS, LETRAS, PIEZAS, VB, HUESO } from './logoBitti.js'

// SVG con el ícono y la palabra. Lo pinta pintarLogo() (logoBitti.js) cuadro a cuadro.
const LogoBitti = forwardRef(function LogoBitti({ className = '', estado = 'palabra' }, ref) {
  return (
    <svg
      ref={ref}
      className={className}
      viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
      width={VB.w}
      height={VB.h}
      aria-hidden="true"
    >
      <g>
        {LETRAS.map((l) => (
          <path key={l.id} data-letra={l.id} d={l.d} fill={HUESO} fillRule="evenodd" opacity={estado === 'palabra' ? 1 : 0} />
        ))}
      </g>
      <g data-grupo="piezas">
        {PIEZAS.map((p) => {
          const [x, y, w, h, rx, c] = ESTADOS[estado][p]
          return <rect key={p} data-pieza={p} x={x} y={y} width={w} height={h} rx={rx} fill={c} />
        })}
      </g>
    </svg>
  )
})

export default LogoBitti
