// Punto único de conexión con el backend de BITTI.
// - Las consultas de contacto van a /api/consultas (functions/api/consultas.js en Cloudflare), que las guarda
//   en Google Sheets. En producción se usa siempre; con `npm run dev` quedan en modo demo, salvo que
//   VITE_API_URL apunte a un servidor (por ejemplo `wrangler pages dev`).
// - El Agrobot sigue en modo demo mientras VITE_API_URL esté vacía.

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
export const hayBackend = Boolean(API_URL)
const consultasReales = hayBackend || import.meta.env.PROD

const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

async function post(ruta, cuerpo) {
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  })
  if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}`)
  return respuesta.json().catch(() => ({}))
}

/**
 * Envía una consulta del formulario de contacto.
 * @param {{ nombre: string, contacto: string, zona: string, interes: string[], mensaje: string }} datos
 */
export async function enviarConsulta(datos) {
  if (!consultasReales) {
    await esperar(700)
    console.info('[demo] consulta de contacto', datos)
    return { ok: true, demo: true }
  }
  return post('/api/consultas', datos)
}

/**
 * Pregunta al Agrobot. En el back se espera el mismo esquema que el chat actual:
 * { pregunta, historial: [{ role, content }] } -> { respuesta }
 */
export async function preguntarAgrobot(pregunta, historial = []) {
  if (!hayBackend) throw new Error('El Agrobot todavía no está conectado')
  return post('/api/chat', { pregunta, historial })
}
