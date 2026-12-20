// Cloudflare Pages Function: POST /api/consultas
// Recibe lo que la gente completa en la charla de contacto y lo agrega como fila en una planilla de Google Sheets.
//
// Variables (Cloudflare → tu proyecto → Settings → Variables and Secrets):
//   GOOGLE_CREDENTIALS  (secreto) el JSON completo de la clave de la cuenta de servicio de Google
//   GOOGLE_SHEET_ID     el ID de la planilla (lo que está entre /d/ y /edit en la URL)
//   GOOGLE_SHEET_TAB    opcional, nombre de la pestaña. Por defecto "Consultas"

const ENCABEZADOS = ['Fecha', 'Nombre', 'Contacto', 'Localidad', 'Intereses', 'Comentario']
const INTERESES_VALIDOS = ['Estaca de humedad', 'Collar para ganado', 'Gestión de campañas', 'Agrobot']
const MAX = { nombre: 80, contacto: 120, zona: 120, mensaje: 2000 }

const json = (cuerpo, status = 200) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' } })

function texto(valor, max) {
  return typeof valor === 'string' ? valor.trim().slice(0, max) : ''
}

function validar(d) {
  const datos = {
    nombre: texto(d?.nombre, MAX.nombre),
    contacto: texto(d?.contacto, MAX.contacto),
    zona: texto(d?.zona, MAX.zona),
    mensaje: texto(d?.mensaje, MAX.mensaje),
    interes: Array.isArray(d?.interes) ? d.interes.filter((i) => INTERESES_VALIDOS.includes(i)) : [],
  }
  if (!datos.nombre) return { error: 'Falta el nombre.' }
  const esEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.contacto)
  const esTel = /^[+\d][\d\s-]{7,}$/.test(datos.contacto)
  if (!esEmail && !esTel) return { error: 'El contacto tiene que ser un email o un teléfono.' }
  return { datos }
}

// ---- Autenticación con Google (cuenta de servicio, JWT firmado con RS256) ----

const base64url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const base64urlTexto = (s) => base64url(new TextEncoder().encode(s))

function pemABytes(pem) {
  const b64 = pem.replace(/-----[^-]+-----/g, '').replace(/\\n/g, '').replace(/\s+/g, '')
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
}

let tokenGuardado = { valor: '', vence: 0 }

async function obtenerToken(credenciales) {
  const ahora = Math.floor(Date.now() / 1000)
  if (tokenGuardado.valor && tokenGuardado.vence - 60 > ahora) return tokenGuardado.valor

  const cabecera = base64urlTexto(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const reclamo = base64urlTexto(
    JSON.stringify({
      iss: credenciales.client_email,
      scope: 'https://www.googleapis.com/auth/spreadsheets',
      aud: 'https://oauth2.googleapis.com/token',
      iat: ahora,
      exp: ahora + 3600,
    }),
  )
  const clave = await crypto.subtle.importKey(
    'pkcs8',
    pemABytes(credenciales.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const firma = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', clave, new TextEncoder().encode(`${cabecera}.${reclamo}`))
  const jwt = `${cabecera}.${reclamo}.${base64url(firma)}`

  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  })
  const respuesta = await r.json().catch(() => ({}))
  if (!r.ok || !respuesta.access_token) throw new Error(`Google no dio el token: ${r.status}`)
  tokenGuardado = { valor: respuesta.access_token, vence: ahora + (respuesta.expires_in ?? 3600) }
  return tokenGuardado.valor
}

// ---- Planilla ----

async function llamarSheets(token, url, opciones = {}) {
  const r = await fetch(url, {
    ...opciones,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...opciones.headers },
  })
  if (!r.ok) throw new Error(`Google Sheets respondió ${r.status}`)
  return r.json()
}

async function agregarFila(env, fila) {
  const credenciales = JSON.parse(env.GOOGLE_CREDENTIALS)
  const token = await obtenerToken(credenciales)
  const hoja = env.GOOGLE_SHEET_TAB || 'Consultas'
  const base = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(env.GOOGLE_SHEET_ID)}/values`
  const rango = encodeURIComponent(`'${hoja.replace(/'/g, "''")}'!A1:F1`)

  // Si la pestaña está vacía, primero escribe los encabezados
  const actual = await llamarSheets(token, `${base}/${rango}`)
  if (!actual.values?.length) {
    await llamarSheets(token, `${base}/${rango}?valueInputOption=RAW`, {
      method: 'PUT',
      body: JSON.stringify({ values: [ENCABEZADOS] }),
    })
  }

  // RAW: lo que escribe la gente se guarda como texto, nunca como fórmula
  await llamarSheets(token, `${base}/${rango}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
    method: 'POST',
    body: JSON.stringify({ values: [fila] }),
  })
}

function fechaArgentina() {
  return new Intl.DateTimeFormat('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date())
}

export async function onRequestPost({ request, env }) {
  if (!env.GOOGLE_CREDENTIALS || !env.GOOGLE_SHEET_ID) {
    console.error('Faltan GOOGLE_CREDENTIALS o GOOGLE_SHEET_ID en las variables del proyecto')
    return json({ ok: false, error: 'El servidor no está configurado.' }, 500)
  }

  let cuerpo
  try {
    cuerpo = await request.json()
  } catch {
    return json({ ok: false, error: 'Los datos no llegaron bien.' }, 400)
  }

  const { datos, error } = validar(cuerpo)
  if (error) return json({ ok: false, error }, 400)

  try {
    await agregarFila(env, [
      fechaArgentina(),
      datos.nombre,
      datos.contacto,
      datos.zona,
      datos.interes.join(', '),
      datos.mensaje,
    ])
    return json({ ok: true })
  } catch {
    // El mensaje del proveedor puede incluir información de la cuenta de servicio.
    console.error('Falló el registro de la consulta en Google Sheets')
    return json({ ok: false, error: 'No pudimos guardar la consulta.' }, 502)
  }
}
