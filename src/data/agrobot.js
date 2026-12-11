// Conversaciones de ejemplo para la demo del Agrobot. Datos inventados.
// `adjunto` define qué mini visual acompaña la respuesta.
// `reaccion`: datos | alerta | explicando | contento (ver agrobot3d/Robot3D.jsx).

export const EJEMPLOS = [
  {
    id: 'humedad',
    reaccion: 'datos', // gesto del robot 3D al terminar la respuesta
    pestana: 'Humedad',
    pregunta: '¿Cómo está la humedad del lote 4?',
    respuesta:
      'El lote 4 está en 18 % a 30 cm, por debajo del umbral de riego de 22 % que configuraste. Bajó 9 puntos en la última semana y no se esperan lluvias hasta el jueves.',
    adjunto: {
      tipo: 'humedad',
      dias: ['Vie', 'Sáb', 'Dom', 'Lun', 'Mar', 'Mié', 'Hoy'],
      valores: [27, 26.2, 25, 23.8, 22.1, 20, 18],
      umbral: 22,
      alerta: 'Debajo del umbral de riego',
    },
  },
  {
    id: 'ganado',
    reaccion: 'alerta', // gesto del robot 3D al terminar la respuesta
    pestana: 'Ganado',
    pregunta: '¿Está todo el ganado adentro de la cerca?',
    respuesta:
      'Hay 1 animal afuera. La vaca 214 salió por el borde norte del potrero 2 hace 12 minutos. Las otras 47 están adentro y con movimiento normal.',
    adjunto: {
      tipo: 'ganado',
      alerta: 'Vaca 214 fuera de la cerca, potrero 2',
    },
  },
  {
    id: 'labor',
    reaccion: 'explicando', // gesto del robot 3D al terminar la respuesta
    pestana: 'Cargar una labor',
    pregunta: '¿Cómo cargo una pulverización en el lote 2?',
    respuesta: 'Desde el celular o la compu, son cuatro pasos:',
    adjunto: {
      tipo: 'pasos',
      pasos: [
        'Entrá a Campañas y elegí la campaña activa.',
        'Abrí el lote 2 y tocá Nueva labor.',
        'Elegí Pulverización, la fecha y los insumos con su dosis.',
        'Guardá. El stock de insumos se descuenta solo.',
      ],
    },
  },
  {
    id: 'rinde',
    reaccion: 'contento', // gesto del robot 3D al terminar la respuesta
    pestana: 'Rinde',
    pregunta: '¿Cuánto rindió la soja la campaña pasada?',
    respuesta: 'La soja 25/26 promedió 3.420 kg/ha en 4 lotes. El mejor fue el lote 2, con 3.910 kg/ha.',
    adjunto: {
      tipo: 'rinde',
      lotes: [
        { nombre: 'Lote 1', valor: 3380 },
        { nombre: 'Lote 2', valor: 3910 },
        { nombre: 'Lote 3', valor: 3150 },
        { nombre: 'Lote 4', valor: 3240 },
      ],
    },
  },
]
