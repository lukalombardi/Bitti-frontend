// Avisos chicos entre secciones y el fondo: cuando una sección muestra una alerta
// (el mapa con un campo en alerta, Agrobot avisando), el fondo se tiñe de naranja.
const activos = new Map()
const oyentes = new Set()

export function avisarAlerta(seccion, activo) {
  if (Boolean(activos.get(seccion)) === Boolean(activo)) return
  activos.set(seccion, Boolean(activo))
  oyentes.forEach((f) => f(seccion, Boolean(activo)))
}

export function hayAlerta(seccion) {
  return Boolean(activos.get(seccion))
}

export function escucharAlertas(f) {
  oyentes.add(f)
  return () => oyentes.delete(f)
}
