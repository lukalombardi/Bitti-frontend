import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { PREGUNTAS } from '../src/data/contenido.js'
import { EQUIPOS } from '../src/data/equipos.js'

const home = 'https://bitti.it.com/'
const leer = (ruta) => readFileSync('dist/' + ruta, 'utf8')
const html = leer('index.html')

test('la landing es legible sin ejecutar JavaScript', () => {
  assert.match(html, /<html lang="es-AR"/)
  assert.equal(html.match(/<h1\b/g)?.length, 1)
  assert.match(html, /<main\b/)
  assert.ok(!html.includes('/src/'), 'La portada compilada debe usar recursos de dist')
  for (const { p, r } of PREGUNTAS) {
    assert.ok(html.includes(p) && html.includes(r), p)
  }
  assert.doesNotMatch(html, /noindex|localhost|127\.0\.0\.1|GOOGLE_CREDENTIALS|BEGIN PRIVATE KEY/i)
  assert.match(leer('404.html'), /content="noindex"/)
})

test('sitemap, canonicals y robots coinciden', () => {
  const sitemap = leer('sitemap.xml')
  assert.match(sitemap, /xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9"/)
  assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]), [home])
  const robots = leer('robots.txt')
  assert.match(robots, /^User-agent: \*\s+Allow: \/\s+Sitemap: https:\/\/bitti\.it\.com\/sitemap\.xml\s*$/)
  assert.deepEqual([...html.matchAll(/rel="canonical" href="([^"]+)"/g)].map(m => m[1]), [home])
  assert.ok(html.includes('property="og:url" content="' + home + '"'))
})

test('sin IDs duplicados, enlaces internos rotos ni archivos ausentes', () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])
  assert.equal(new Set(ids).size, ids.length)
  for (const [, valor] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (valor.startsWith('#')) assert.ok(ids.includes(valor.slice(1)), valor)
    if (valor.startsWith('/') && valor !== '/') assert.ok(existsSync('dist' + valor), valor)
    assert.ok(!valor.startsWith('http://'), valor)
  }
  for (const [, ref] of html.matchAll(/\s(?:aria-controls|aria-labelledby|for)="([^"]+)"/g)) {
    for (const id of ref.split(' ')) assert.ok(ids.includes(id), id)
  }
})

test('el grafo identifica la organización, el sitio y la página', () => {
  const json = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  assert.equal(json['@context'], 'https://schema.org')
  const nodos = json['@graph']
  assert.deepEqual(nodos.map(n => n['@type']), ['Organization', 'WebSite', 'WebPage'])
  for (const nodo of nodos) assert.equal(nodo.url, home)
  assert.equal(nodos[1].publisher['@id'], nodos[0]['@id'])
  assert.equal(nodos[2].isPartOf['@id'], nodos[1]['@id'])
  assert.equal(nodos[2].name, html.match(/<title>(.*?)<\/title>/)[1])
})

test('la tarjeta social y el icono se distribuyen con las dimensiones declaradas', () => {
  for (const [nombre, ancho, alto] of [['bitti-campo.png', 1200, 630], ['apple-touch-icon.png', 180, 180]]) {
    const imagen = readFileSync('dist/' + nombre)
    assert.equal(imagen.readUInt32BE(16), ancho)
    assert.equal(imagen.readUInt32BE(20), alto)
  }
  for (const etiqueta of ['og:image', 'twitter:image']) {
    assert.ok(html.includes('"' + etiqueta + '" content="' + home + 'bitti-campo.png"'))
  }
})

test('cada equipo tiene sus animaciones y no se nombra la electrónica', () => {
  for (const { id, nombre, resumen, pasos } of EQUIPOS) {
    assert.ok(html.includes(nombre) && html.includes(resumen), id)
    for (const archivo of ['campo.mp4', 'campo.webp', 'historia.mp4', 'historia.webp']) {
      assert.ok(existsSync(`dist/equipos/${id}-${archivo}`), `${id}-${archivo}`)
    }
    assert.equal(pasos[0].t, 0)
    for (let i = 1; i < pasos.length; i++) assert.ok(pasos[i].t > pasos[i - 1].t, id)
  }
  assert.doesNotMatch(JSON.stringify(EQUIPOS), /lora|gnss|gps|rs485|rak\d|raspberry|gateway|sensor|sonda|placa|MHz|\bIP\b/i)
})
