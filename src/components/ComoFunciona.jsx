import { PASOS } from '../data/contenido.js'
import './ComoFunciona.css'

function Recorrido() {
  return (
    <div className="como-recorrido" aria-hidden="true">
      <svg viewBox="0 0 1080 260" fill="none">
        <defs>
          <linearGradient id="como-tierra" x1="90" y1="80" x2="270" y2="225" gradientUnits="userSpaceOnUse">
            <stop stopColor="#bddb83" /><stop offset="1" stopColor="#699b5e" />
          </linearGradient>
          <linearGradient id="como-metal" x1="511" y1="75" x2="569" y2="185" gradientUnits="userSpaceOnUse">
            <stop stopColor="#e8eee1" /><stop offset="1" stopColor="#91a99d" />
          </linearGradient>
        </defs>
        <path className="como-ruta" d="M264 143H430Q454 143 454 119V108Q454 91 474 91H501M580 91H614Q634 91 634 111V121Q634 143 655 143H814" />
        <path className="como-senal" d="M264 143H430Q454 143 454 119V108Q454 91 474 91H501M580 91H614Q634 91 634 111V121Q634 143 655 143H814" />
        <circle cx="360" cy="143" r="5" fill="#65944a" />
        <circle cx="720" cy="143" r="5" fill="#65944a" />
        <g className="como-dispositivo como-dispositivo-suelo">
          <ellipse cx="180" cy="216" rx="107" ry="14" fill="#112b2d" opacity=".07" />
          <path d="m80 160 100-56 100 56v24l-100 56-100-56Z" fill="#92724e" />
          <path d="m180 216 100-56v24l-100 56Z" fill="#735b43" />
          <path d="m80 160 100-56 100 56-100 56Z" fill="url(#como-tierra)" />
          <g stroke="#e0edc9" strokeWidth="3" opacity=".7">
            <path d="m106 155 75-42M123 165l75-42M140 175l75-42M157 185l75-42M174 195l75-42" />
          </g>
          <path d="M183 148v49" stroke="#173a36" strokeWidth="7" strokeLinecap="round" />
          <path d="m166 91 17-9 17 9v57l-17 9-17-9Z" fill="#eaf0df" />
          <path d="m183 100 17-9v57l-17 9Z" fill="#b2c8b8" />
          <path d="m166 91 17-9 17 9-17 9Z" fill="#ccf46d" />
          <circle cx="174" cy="113" r="3" fill="#4d8655" />
          <path className="como-ondas" d="M160 76q23-22 46 0M150 65q33-31 66 0" stroke="#64954f" strokeWidth="2" strokeLinecap="round" />
        </g>
        <g className="como-dispositivo como-dispositivo-estacion">
          <ellipse cx="540" cy="216" rx="77" ry="12" fill="#112b2d" opacity=".07" />
          <path d="m480 193 60-33 60 33-60 33Z" fill="#d5deca" />
          <path d="M540 76v120" stroke="#38564d" strokeWidth="7" />
          <path d="m520 195 20-76 20 76M530 155l23 22M549 155l-22 22" stroke="#5f7f70" strokeWidth="3" />
          <path d="m514 76 27-14 26 14v44l-26 14-27-14Z" fill="url(#como-metal)" />
          <path d="m541 90 26-14v44l-26 14Z" fill="#9aafa0" />
          <path d="m514 76 27-14 26 14-26 14Z" fill="#f5f7ef" />
          <path d="M541 64V43" stroke="#294c3e" strokeWidth="4" strokeLinecap="round" />
          <circle cx="541" cy="40" r="4" fill="#78a941" />
          <circle cx="525" cy="97" r="3" fill="#5a9147" />
          <path className="como-ondas" d="M518 44q-11-17 5-28M564 44q11-17-5-28" stroke="#64954f" strokeWidth="2" strokeLinecap="round" />
        </g>
        <g className="como-dispositivo como-dispositivo-celular">
          <ellipse cx="900" cy="216" rx="70" ry="12" fill="#112b2d" opacity=".07" />
          <rect x="853" y="37" width="94" height="174" rx="18" fill="#153d36" />
          <rect x="859" y="43" width="82" height="161" rx="13" fill="#edf1e5" />
          <rect x="883" y="48" width="34" height="6" rx="3" fill="#153d36" />
          <path d="m869 123 21-32 18 8 22-27v80h-61Z" fill="#d2e0bc" />
          <path d="m869 123 21-32 18 8 22-27" stroke="#548e51" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="866" y="156" width="68" height="32" rx="7" fill="#d1ed9b" />
          <circle cx="878" cy="172" r="6" fill="#548e51" />
          <path d="m875 172 2 2 4-4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M891 168h32M891 176h21" stroke="#55754a" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
      <span className="como-enlace como-enlace-radio">Radio de largo alcance</span>
      <span className="como-enlace como-enlace-internet">Conexión a internet</span>
    </div>
  )
}

export default function ComoFunciona() {
  return (
    <section id="como-funciona" className="seccion claro como">
      <div className="contenedor">
        <div className="como-cabecera" data-reveal>
          <div>
            <p className="como-ceja"><span /> Del campo a vos</p>
            <h2 className="titulo como-titulo">Lo que pasa en el lote,<br /><span>en tu celular.</span></h2>
          </div>
          <p className="como-resumen">Una conexión simple entre lo que pasa en tu campo y las decisiones que tomás cada día.</p>
        </div>
        <Recorrido />
        <ol className="como-pasos">
          {PASOS.map((p, i) => (
            <li key={p.titulo} className="como-paso" data-reveal>
              <span className="como-numero" aria-hidden="true">0{i + 1}</span>
              <div><h3>{p.titulo}</h3><p>{p.texto}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
