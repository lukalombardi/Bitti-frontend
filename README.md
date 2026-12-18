# BITTI · Landing

Landing de BITTI hecha con React + Vite. Por ahora es solo frontend.

## Arrancar

```bash
npm install
npm run dev
```

Se abre en http://localhost:5173.

## Estructura

- `src/components/Logo*.jsx`: el logo animado (cuadrado → 2 rectángulos → logo) y el viaje al encabezado.
- `src/components/Agrobot.jsx` y `src/data/agrobot.js`: la demo del chat. Para sumar un ejemplo, agregalo en `agrobot.js`.
- `src/components/agrobot3d/`: el Agrobot en 3D (three + React Three Fiber, sin modelos externos). Se carga diferido cuando la sección se acerca; mientras tanto muestra una imagen fija. Sigue al mouse y cambia de gesto según el chat (escuchando, pensando, hablando y una reacción por ejemplo: `reaccion` en `src/data/agrobot.js`).
- `src/components/FondoLotes.jsx`: la grilla de lotes que aparece detrás del logo en la intro.
- `src/components/mapa3d/`: el mapa 3D de Argentina. Provincias en relieve (`src/data/provincias.js`, Natural Earth, dominio público); al elegir un campo la cámara viaja y aparece el campo en 3D (`Diorama.jsx`). Los campos de ejemplo están en `src/data/campos.js`.
- `src/components/equipos/`: la sección de equipos en cartas. Al abrir una carta se baja su animación (solo en ese momento): la estaca en 3D con la geometría real de `estaca.html` (`estaca/piezas.bin`), el collar y la estación con el motor isométrico de `collar.html`. Lo que se lee al costado está en `src/data/equipos.js`. `Dispositivos.jsx` quedó sin uso; se puede borrar.
- `src/components/fondo/`: el fondo de toda la página. Degradados navy que cambian de tono por sección al bajar (`TONO` en `FondoVivo.jsx`, colores en `FondoVivo.css`) y una textura suave de curvas de nivel (`curvas.svg`, generada una vez) que se corre apenas con el scroll.
- `src/components/MapaCampos.jsx`: versión plana del mapa, se usa si el navegador no tiene WebGL.
- `src/services/api.js`: única puerta al backend. Las consultas de contacto van a `/api/consultas` en producción; el resto corre en modo demo mientras `VITE_API_URL` esté vacía.
- `functions/api/consultas.js`: guarda las consultas de contacto en Google Sheets (ver abajo).

## Consultas de contacto → Google Sheets

Lo que la gente completa en la charla de contacto lo recibe `functions/api/consultas.js` (una Cloudflare Pages Function en `POST /api/consultas`) y lo agrega como fila en una planilla de Google Sheets, con las columnas **Fecha, Nombre, Contacto, Localidad, Intereses, Comentario**. Si la pestaña está vacía, escribe los encabezados la primera vez.

Variables del proyecto en Cloudflare (Settings → Variables and Secrets, en Production y Preview):

| Nombre | Tipo | Valor |
| --- | --- | --- |
| `GOOGLE_CREDENTIALS` | Secret | El JSON completo de la clave de la cuenta de servicio |
| `GOOGLE_SHEET_ID` | Text | El ID de la planilla (lo que está entre `/d/` y `/edit` en la URL) |
| `GOOGLE_SHEET_TAB` | Text (opcional) | Nombre de la pestaña; por defecto `Consultas` |

La planilla tiene que estar compartida como **Editor** con el email de la cuenta de servicio (`client_email` del JSON). La clave nunca va en el código ni en el repo.

En `npm run dev` el formulario queda en modo demo (no manda nada). Para probar la función en local: `npm run build`, creá `.dev.vars` (está en `.gitignore`) con las mismas variables y corré `npx wrangler pages dev dist`.

## Agrobot con backend (más adelante)

El Agrobot queda listo para `POST /api/chat` con `{ pregunta, historial }` cuando se complete `VITE_API_URL` (copiá `.env.example` como `.env`).

## Pendientes

- WhatsApp y email reales en `src/data/contenido.js` (hoy son placeholders).
