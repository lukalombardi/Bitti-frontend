// Imagen fija del Agrobot (mismos colores que el modelo 3D): solo se ve mientras carga el 3D
// o si el navegador no tiene WebGL. El robot de verdad es Robot3D.jsx.
export default function RobotEstatico() {
  return (
    <svg className="robot-estatico" viewBox="0 0 200 240" aria-hidden="true">
      <ellipse cx="100" cy="226" rx="44" ry="7" fill="rgba(0,0,0,0.25)" />
      <rect x="62" y="132" width="76" height="80" rx="38" fill="#f1f3e8" />
      <circle cx="100" cy="166" r="12" fill="#326252" />
      <circle cx="100" cy="166" r="5" fill="#ccf46c" />
      <rect x="40" y="140" width="16" height="50" rx="8" fill="#f1f3e8" />
      <rect x="144" y="140" width="16" height="50" rx="8" fill="#f1f3e8" />
      <ellipse cx="100" cy="92" rx="56" ry="44" fill="#f1f3e8" />
      <rect x="58" y="72" width="84" height="44" rx="22" fill="#043c2c" />
      <rect x="80" y="84" width="10" height="18" rx="5" fill="#ccf46c" />
      <rect x="110" y="84" width="10" height="18" rx="5" fill="#ccf46c" />
      <rect x="20" y="46" width="160" height="8" rx="4" fill="#89cc2c" />
      <rect x="64" y="22" width="72" height="28" rx="10" fill="#89cc2c" />
      <rect x="64" y="38" width="72" height="8" fill="#043c2c" />
      <path d="M100 22 V8" stroke="#326252" strokeWidth="4" strokeLinecap="round" />
      <path d="M100 10 q12 -10 22 -4 q-10 8 -22 4z M100 12 q-12 -8 -20 -2 q8 8 20 2z" fill="#ccf46c" />
    </svg>
  )
}
