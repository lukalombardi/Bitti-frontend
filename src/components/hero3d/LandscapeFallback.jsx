import { useId } from 'react'

// A lightweight, useful first frame that also survives unavailable WebGL.
export default function LandscapeFallback() {
  const id = useId().replaceAll(':', '')
  return (
    <svg className="hero-landscape-fallback" viewBox="0 0 660 560" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-earth`} x1="330" y1="310" x2="330" y2="480" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a07b4f" /><stop offset="1" stopColor="#3c3e34" />
        </linearGradient>
        <linearGradient id={`${id}-grass`} x1="190" y1="180" x2="470" y2="420" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a4bc68" /><stop offset="1" stopColor="#487443" />
        </linearGradient>
      </defs>
      <ellipse cx="330" cy="458" rx="210" ry="28" fill="#000" opacity=".15" />
      <path d="m67 290 262-143 264 144v72L330 508 67 362z" fill={`url(#${id}-earth)`} />
      <path d="m67 329 263 145 263-145v13L330 489 67 344z" fill="#b49a64" opacity=".36" />
      <path d="m67 292 262-143 264 144-263 146z" fill={`url(#${id}-grass)`} />
      <path d="m88 287 112-61 126 69-112 62z" fill="#527e3c" />
      <path d="m224 365 112-62 125 69-112 63z" fill="#adb960" />
      <path d="m342 299 117-64 114 64-115 63z" fill="#3e745b" />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} strokeWidth="6" strokeLinecap="round">
          <path d={`m${104 + i * 14} ${291 + i * 7.5} 99-55`} stroke="#88af4c" />
          <path d={`m${242 + i * 14} ${367 + i * 7.6} 96-53`} stroke="#d0c87c" />
        </g>
      ))}
      <path d="m77 292 252 139 253-139M209 218l252 139M331 152 79 291" stroke="#d0c4a3" strokeWidth="9" strokeLinejoin="round" />
      <path d="m365 205 50-27 43 24-49 28z" fill="#779a98" />
      <path d="m269 219 45-25 46 25v42l-47 27-44-26z" fill="#ebeee1" />
      <path d="m266 219 47-47 50 47-49 27z" fill="#274f47" />
      <path d="m299 252 15 8v25l-15-9z" fill="#557965" />
      {[[150, 286], [498, 312], [469, 281], [176, 272]].map(([x,y], i) => (
        <g key={i}>
          <path d={`M${x} ${y}v-30`} stroke="#776b49" strokeWidth="6" />
          <ellipse cx={x} cy={y - 40} rx="17" ry="28" fill={i % 2 ? '#93b870' : '#628f59'} />
        </g>
      ))}
      <path d="M385 311V187" stroke="#dce3cf" strokeWidth="6" />
      <path d="m370 250 29 16 20-11-28-16z" fill="#364f69" stroke="#a0b8ab" />
      <circle cx="385" cy="183" r="7" fill="#cdf46e" />
      <path d="M369 174q16-16 32 0m-40-9q24-24 48 0" stroke="#cdf46e" opacity=".65" strokeWidth="2" strokeLinecap="round" />
      <path d="M193 302q70-131 192-119M329 374q-3-122 56-191M490 323q-16-116-105-140" stroke="#d8f49a" strokeDasharray="4 8" opacity=".65" />
      {[[193,302],[329,374],[490,323]].map(([x,y]) => <g key={x}><ellipse cx={x} cy={y+9} rx="18" ry="9" stroke="#d3f48d" opacity=".8" /><path d={`M${x} ${y+8}v-25`} stroke="#eff1db" strokeWidth="3" /><circle cx={x} cy={y-19} r="5" fill="#cdf46e" /></g>)}
    </svg>
  )
}
