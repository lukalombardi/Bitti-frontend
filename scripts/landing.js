import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'

// Sin fallback de SPA: la única página del sitio es /. Vite sirve antes los
// recursos existentes, luego entrega el mismo documento de error que Pages.
function rutas(server, preview = false) {
  const error = readFileSync(new URL('../public/404.html', import.meta.url))
  server.middlewares.use((req, res, next) => {
    const [ruta] = req.url.split('?')
    if (ruta === '/index.html') {
      res.writeHead(301, { Location: '/' + req.url.slice(ruta.length) })
      return res.end()
    }
    if (preview && ruta.startsWith('/assets/')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    }
    next()
  })
  return () => server.middlewares.use((req, res, next) => {
    if (req.url.split('?')[0] === '/index.html') return next()
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' })
    res.end(error)
  })
}

export function landing() {
  let dev
  return {
    name: 'bitti:landing',
    configureServer(server) {
      dev = server
      return rutas(server)
    },
    configurePreviewServer: (server) => rutas(server, true),
    async transformIndexHtml(html) {
      // Reutilizamos el mismo árbol de React en desarrollo y en el HTML de dist.
      const server = dev ?? await createServer({
        configFile: false,
        cacheDir: 'node_modules/.vite-landing',
        plugins: [react()],
        appType: 'custom',
        server: { middlewareMode: true, hmr: false, watch: null },
        optimizeDeps: { noDiscovery: true },
      })
      try {
        const { default: App } = await server.ssrLoadModule('/src/App.jsx')
        const contenido = renderToString(createElement(App))
        return html.replace('<div id="root"></div>', () => `<div id="root">${contenido}</div>`)
      } finally {
        if (!dev) await server.close()
      }
    },
  }
}
