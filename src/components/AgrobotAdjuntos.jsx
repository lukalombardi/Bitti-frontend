// Mini visuales que acompañan las respuestas del Agrobot.

function Humedad({ dias, valores, umbral, alerta }) {
  const W = 320
  const H = 128
  const pad = { l: 30, r: 12, t: 12, b: 24 }
  const min = 14
  const max = 30
  const x = (i) => pad.l + (i * (W - pad.l - pad.r)) / (valores.length - 1)
  const y = (v) => pad.t + ((max - v) * (H - pad.t - pad.b)) / (max - min)
  const linea = valores.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ')
  const ultimo = valores.length - 1
  return (
    <figure className="adjunto">
      <svg viewBox={`0 0 ${W} ${H}`} className="grafico" role="img" aria-label={`Humedad del lote 4 en la última semana: de ${valores[0]} % a ${valores[ultimo]} %. Umbral ${umbral} %.`}>
        {[18, 22, 26, 30].map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} className="grilla" />
            <text x={pad.l - 8} y={y(v) + 4} className="eje" textAnchor="end">
              {v}%
            </text>
          </g>
        ))}
        <line x1={pad.l} x2={W - pad.r} y1={y(umbral)} y2={y(umbral)} className="umbral" />
        <path d={linea} className="serie" pathLength="1" />
        {dias.map((d, i) => (
          <text key={d} x={x(i)} y={H - 6} className="eje" textAnchor="middle">
            {d}
          </text>
        ))}
        <circle cx={x(ultimo)} cy={y(valores[ultimo])} r="5" className="punto-alerta" />
      </svg>
      <figcaption className="chip-alerta">{alerta}</figcaption>
    </figure>
  )
}

// Rodeo de ejemplo: posiciones dentro del potrero (0..100)
const VACAS = [
  [22, 38], [30, 52], [38, 44], [26, 66], [44, 60], [52, 48], [58, 64], [36, 74], [64, 40], [70, 56], [48, 78], [62, 76], [76, 70], [56, 34],
]

function Ganado({ alerta }) {
  return (
    <figure className="adjunto">
      <svg viewBox="0 0 320 150" className="grafico" role="img" aria-label="Mapa del potrero 2: 47 animales adentro y la vaca 214 afuera, sobre el borde norte.">
        <rect x="40" y="30" width="240" height="112" rx="16" className="potrero" />
        <rect x="40" y="30" width="240" height="112" rx="16" className="cerca" />
        <text x="52" y="132" className="eje">Potrero 2</text>
        {VACAS.map(([cx, cy], i) => (
          <circle key={i} cx={40 + cx * 2.4} cy={30 + cy * 1.12} r="3.6" className="vaca" />
        ))}
        <circle cx="198" cy="16" r="10" className="pulso" />
        <circle cx="198" cy="16" r="4.5" className="vaca-afuera" />
        <text x="212" y="20" className="eje etiqueta-afuera">214</text>
      </svg>
      <figcaption className="chip-alerta">{alerta}</figcaption>
    </figure>
  )
}

function Pasos({ pasos }) {
  return (
    <ol className="adjunto pasos-lista">
      {pasos.map((p) => (
        <li key={p}>{p}</li>
      ))}
    </ol>
  )
}

function Rinde({ lotes }) {
  const max = Math.max(...lotes.map((l) => l.valor))
  const fmt = new Intl.NumberFormat('es-AR')
  return (
    <figure className="adjunto">
      <ul className="barras" aria-label="Rinde de soja por lote, en kg por hectárea">
        {lotes.map((l) => (
          <li key={l.nombre} className={l.valor === max ? 'mejor' : ''}>
            <span className="barras-nombre">{l.nombre}</span>
            <span className="barras-pista">
              <span className="barras-valor" style={{ width: `${(l.valor / max) * 100}%` }} />
            </span>
            <span className="barras-numero">{fmt.format(l.valor)}</span>
          </li>
        ))}
      </ul>
    </figure>
  )
}

function Stock({ insumos, alerta }) {
  return (
    <figure className="adjunto">
      <ul className="barras stock" aria-label="Stock de insumos en el galpón">
        {insumos.map((i) => (
          <li key={i.nombre} className={i.bajo ? 'bajo' : ''}>
            <span className="barras-nombre">{i.nombre}</span>
            <span className="barras-pista">
              <span className="barras-valor" style={{ width: `${i.nivel * 100}%` }} />
            </span>
            <span className="barras-numero">{i.cantidad}</span>
          </li>
        ))}
      </ul>
      {alerta && <figcaption className="chip-alerta">{alerta}</figcaption>}
    </figure>
  )
}

export default function Adjunto({ adjunto }) {
  switch (adjunto?.tipo) {
    case 'humedad':
      return <Humedad {...adjunto} />
    case 'ganado':
      return <Ganado {...adjunto} />
    case 'pasos':
      return <Pasos {...adjunto} />
    case 'rinde':
      return <Rinde {...adjunto} />
    case 'stock':
      return <Stock {...adjunto} />
    default:
      return null
  }
}
