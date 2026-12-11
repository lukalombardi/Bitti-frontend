// Misma proyección que src/data/provincias.js
const LON0 = -64
const LAT0 = -38
const COS = Math.cos((LAT0 * Math.PI) / 180)

export const proyectar = ([lon, lat]) => [(lon - LON0) * COS, lat - LAT0]

// El mapa se dibuja en el plano XY y se acuesta (rotación -90° en X):
// x queda igual, el norte (+y) va hacia -z y el relieve sube en +y.
export const aMundo = ([x, y], alto = 0) => [x, alto, -y]

export const ALTO_PROVINCIA = 0.3
