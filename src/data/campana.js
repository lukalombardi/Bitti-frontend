// Campaña de ejemplo para la sección "Y toda la campaña, en orden".
// Datos ilustrativos: no salen de ningún campo real.

export const ESTADOS = {
  sembrado: { nombre: 'Sembrado', color: '#7a5a3a' },
  mantenimiento: { nombre: 'En mantenimiento', color: '#4f9a3d' },
  cosechado: { nombre: 'Cosechado', color: '#d6b45a' },
}

export const TAREAS = {
  siembra: { nombre: 'Siembra', color: '#4f9a3d' },
  fertilizante: { nombre: 'Fertilizante', color: '#3f7fb3' },
  insecticida: { nombre: 'Insecticida', color: '#c0503a' },
  herbicida: { nombre: 'Herbicida', color: '#8a62b3' },
  fungicida: { nombre: 'Fungicida', color: '#2f9e8f' },
  cosecha: { nombre: 'Cosecha', color: '#c99a2e' },
}

// Fechas en formato ISO (AAAA-MM-DD); se muestran como dd/mm/aa.
export const LOTES = [
  {
    id: 1, cultivo: 'Trigo', hectareas: 42, estado: 'mantenimiento',
    registro: [
      { tarea: 'siembra', fecha: '2026-06-23' },
      { tarea: 'fertilizante', fecha: '2026-07-12', detalle: 'Urea · 120 kg/ha' },
      { tarea: 'insecticida', fecha: '2026-08-08' },
      { tarea: 'herbicida', fecha: '2026-08-08' },
    ],
  },
  {
    id: 2, cultivo: 'Soja', hectareas: 35, estado: 'sembrado',
    registro: [
      { tarea: 'herbicida', fecha: '2026-10-10', detalle: 'Barbecho químico' },
      { tarea: 'siembra', fecha: '2026-11-18' },
      { tarea: 'herbicida', fecha: '2026-11-19', detalle: 'Preemergente' },
    ],
  },
  {
    id: 3, cultivo: 'Maíz', hectareas: 58, estado: 'mantenimiento',
    registro: [
      { tarea: 'siembra', fecha: '2026-10-02' },
      { tarea: 'fertilizante', fecha: '2026-10-25', detalle: 'UAN · 150 l/ha' },
      { tarea: 'herbicida', fecha: '2026-11-05' },
      { tarea: 'insecticida', fecha: '2026-11-28' },
    ],
  },
  {
    id: 4, cultivo: 'Cebada', hectareas: 27, estado: 'cosechado',
    registro: [
      { tarea: 'siembra', fecha: '2026-06-15' },
      { tarea: 'fertilizante', fecha: '2026-07-20' },
      { tarea: 'fungicida', fecha: '2026-09-10' },
      { tarea: 'cosecha', fecha: '2026-11-30', detalle: '4.800 kg/ha' },
    ],
  },
  {
    id: 5, cultivo: 'Girasol', hectareas: 31, estado: 'sembrado',
    registro: [
      { tarea: 'herbicida', fecha: '2026-09-20' },
      { tarea: 'siembra', fecha: '2026-11-08' },
      { tarea: 'fertilizante', fecha: '2026-11-20' },
    ],
  },
  {
    id: 6, cultivo: 'Trigo', hectareas: 40, estado: 'cosechado',
    registro: [
      { tarea: 'siembra', fecha: '2026-05-28' },
      { tarea: 'fertilizante', fecha: '2026-06-30' },
      { tarea: 'herbicida', fecha: '2026-07-22' },
      { tarea: 'fungicida', fecha: '2026-08-25' },
      { tarea: 'cosecha', fecha: '2026-12-05', detalle: '5.200 kg/ha' },
    ],
  },
]

export function fechaCorta(iso) {
  const [a, m, d] = iso.split('-')
  return `${d}/${m}/${a.slice(2)}`
}
