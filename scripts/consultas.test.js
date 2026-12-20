import { test } from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync } from 'node:crypto'
import { onRequestPost } from '../functions/api/consultas.js'

const enviar = (body, env) => onRequestPost({
  request: new Request('https://example.org/api/consultas', { method: 'POST', body }),
  env,
})

test('rechaza el JSON mal formado y los contactos inválidos antes de consultar a Google', async () => {
  const env = { GOOGLE_CREDENTIALS: '{}', GOOGLE_SHEET_ID: 'prueba' }
  for (const datos of ['{', '{}', '{"nombre":"Demo","contacto":"incorrecto"}']) {
    const r = await enviar(datos, env)
    assert.equal(r.status, 400)
    assert.equal(r.headers.get('cache-control'), 'no-store')
    assert.equal(r.headers.get('x-robots-tag'), 'noindex')
    assert.equal((await r.json()).ok, false)
  }
})

test('simula el alta en una hoja vacía, el filtrado y un fallo de Sheets sin tráfico de red', async (t) => {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const env = {
    GOOGLE_CREDENTIALS: JSON.stringify({
      client_email: 'prueba@example.org',
      private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
    }),
    GOOGLE_SHEET_ID: 'hoja-de-prueba',
  }
  const datos = JSON.stringify({
    nombre: ' Prueba ', contacto: 'qa@example.org', zona: '',
    interes: ['Agrobot', 'otro'], mensaje: '=1+1',
  })
  const llamadas = []
  t.mock.method(globalThis, 'fetch', async (url, opciones) => {
    llamadas.push({ url, ...opciones })
    if (url === 'https://oauth2.googleapis.com/token') return Response.json({ access_token: 'simulado' })
    return Response.json({})
  })
  const respuesta = await enviar(datos, env)
  assert.equal(respuesta.status, 200)
  assert.deepEqual(await respuesta.json(), { ok: true })
  assert.deepEqual(llamadas.map(l => l.method ?? 'GET'), ['POST', 'GET', 'PUT', 'POST'])
  const fila = llamadas.at(-1)
  assert.match(fila.url, /:append\?valueInputOption=RAW/)
  assert.deepEqual(JSON.parse(fila.body).values[0].slice(1), ['Prueba', 'qa@example.org', '', 'Agrobot', '=1+1'])

  const log = t.mock.method(console, 'error', () => {})
  fetch.mock.mockImplementation(async () => new Response('detalle interno', { status: 503 }))
  const error = await enviar(datos, env)
  assert.equal(error.status, 502)
  assert.doesNotMatch(await error.text(), /detalle interno|qa@example/)
  assert.doesNotMatch(JSON.stringify(log.mock.calls.map(c => c.arguments)), /detalle interno|qa@example/)
})
