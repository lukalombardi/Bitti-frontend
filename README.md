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
- `src/services/api.js`: única puerta al backend. Con `VITE_API_URL` vacía todo corre en modo demo.

## Conectar el backend más adelante

1. Copiá `.env.example` como `.env` y completá `VITE_API_URL`.
2. El formulario hace `POST /api/consultas` con `{ nombre, contacto, zona, interes, mensaje }`.
3. El Agrobot queda listo para `POST /api/chat` con `{ pregunta, historial }`.

## Pendientes

- WhatsApp y email reales en `src/data/contenido.js` (hoy son placeholders).
