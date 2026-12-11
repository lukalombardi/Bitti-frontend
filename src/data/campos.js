// Campos de ejemplo para el mapa. Coordenadas en un lienzo de 1000 × 620.
// Cada lote: [x, y, ancho, alto, estado] relativo al origen del campo.
// estado: 'ok' | 'alerta' | 'potrero'
// lonLat ubica el campo en el mapa 3D; humedad es la última lectura de la estaca de cada lote (null = potrero).

export const CAMPOS = [
  {
    id: 'esperanza',
    nombre: 'La Esperanza',
    provincia: 'AR-B',
    provinciaNombre: 'Buenos Aires',
    zona: 'Cerca de Pergamino',
    lonLat: [-60.6, -33.9],
    humedad: [31, 28, 26, 18], // % a 30 cm, por lote
    ganado: 0,
    origen: [90, 110],
    hectareas: 420,
    dispositivos: '6 estacas',
    lotes: [
      [0, 0, 74, 176, 'ok'],
      [88, 0, 128, 81, 'ok'],
      [88, 95, 128, 81, 'ok'],
      [230, 0, 96, 176, 'alerta'],
    ],
    alertas: ['Lote 4: humedad 18 % a 30 cm, debajo del umbral de riego.'],
  },
  {
    id: 'molino',
    nombre: 'El Molino',
    provincia: 'AR-X',
    provinciaNombre: 'Córdoba',
    zona: 'Cerca de Villa María',
    lonLat: [-63.2, -32.4],
    humedad: [27, 24, 25, null],
    ganado: 48,
    origen: [580, 70],
    hectareas: 260,
    dispositivos: '48 collares y 2 estacas',
    lotes: [
      [0, 0, 160, 96, 'ok'],
      [0, 110, 73, 96, 'ok'],
      [87, 110, 73, 96, 'ok'],
      [174, 0, 96, 206, 'potrero'],
    ],
    vacaAfuera: [222, -18],
    alertas: ['Vaca 214 fuera de la cerca, borde norte del potrero 2.'],
  },
  {
    id: 'rita',
    nombre: 'Santa Rita',
    provincia: 'AR-E',
    provinciaNombre: 'Entre Ríos',
    zona: 'Cerca de Gualeguaychú',
    lonLat: [-58.6, -33.0],
    humedad: [29, 30, 27],
    ganado: 0,
    origen: [400, 370],
    hectareas: 180,
    dispositivos: '3 estacas',
    lotes: [
      [0, 0, 118, 74, 'ok'],
      [0, 88, 118, 74, 'ok'],
      [132, 0, 86, 162, 'ok'],
    ],
    alertas: [],
  },
]
