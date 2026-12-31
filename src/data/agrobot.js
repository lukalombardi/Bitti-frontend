// Conversaciones de ejemplo para la demo del Agrobot. Datos inventados.
// `adjunto` define qué mini visual acompaña la respuesta.
// `reaccion`: datos | alerta | explicando | contento (ver agrobot3d/Robot3D.jsx).
// EJEMPLOS son las consultas (modo Consultar); CARGAS, las cargas por chat (modo Cargar).
//
// En Consultar los datos viajan del campo a la respuesta:
//   `fuentes` son de dónde sale cada dato (salen del robot y quedan pegadas arriba de la respuesta).
//     tipo: estaca | collar | cerca | galpon | registro | pronostico (elige el ícono)
//   `marcas` son los datos de la respuesta que vienen de esas fuentes, en el orden en que aparecen.

export const EJEMPLOS = [
  {
    id: 'humedad',
    reaccion: 'datos', // gesto del robot 3D al terminar la respuesta
    pestana: 'Humedad',
    pregunta: '¿Cómo está la humedad del lote 4?',
    respuesta:
      'El lote 4 está en 18 % a 30 cm, por debajo del umbral de riego de 22 % que configuraste. Bajó 9 puntos en la última semana y no se esperan lluvias hasta el jueves.',
    fuentes: [
      { tipo: 'estaca', nombre: 'Estaca del lote 4', detalle: 'hace 12 min' },
      { tipo: 'pronostico', nombre: 'Pronóstico', detalle: '7 días' },
    ],
    marcas: ['18 %', '9 puntos', 'jueves'],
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
    fuentes: [
      { tipo: 'collar', nombre: 'Collar de la vaca 214', detalle: 'hace 12 min' },
      { tipo: 'cerca', nombre: 'Cerca del potrero 2' },
    ],
    marcas: ['1 animal', 'vaca 214', '12 minutos', '47'],
    adjunto: {
      tipo: 'ganado',
      alerta: 'Vaca 214 fuera de la cerca, potrero 2',
    },
  },
  {
    id: 'stock',
    reaccion: 'explicando', // gesto del robot 3D al terminar la respuesta
    pestana: 'Stock',
    pregunta: '¿Cuánto glifosato me queda?',
    respuesta:
      'Te quedan 140 litros en el galpón. Con la dosis que venís usando, 2 litros por hectárea, te alcanza para unas 70 hectáreas.',
    fuentes: [
      { tipo: 'galpon', nombre: 'Stock del galpón', detalle: 'hoy' },
      { tipo: 'registro', nombre: 'Tus pulverizaciones' },
    ],
    marcas: ['140 litros', '2 litros por hectárea', '70 hectáreas'],
    adjunto: {
      tipo: 'stock',
      insumos: [
        { nombre: 'Glifosato', cantidad: '140 l', nivel: 0.18, bajo: true },
        { nombre: 'Urea', cantidad: '2.300 kg', nivel: 0.62 },
        { nombre: 'Semilla de soja', cantidad: '6.200 kg', nivel: 0.8 },
      ],
      alerta: 'Glifosato: quedan pocos litros',
    },
  },
  {
    id: 'rinde',
    reaccion: 'contento', // gesto del robot 3D al terminar la respuesta
    pestana: 'Rinde',
    pregunta: '¿Cuánto rindió la soja la campaña pasada?',
    respuesta: 'La soja 25/26 promedió 3.420 kg/ha en 4 lotes. El mejor fue el lote 2, con 3.910 kg/ha.',
    fuentes: [{ tipo: 'registro', nombre: 'Cosechas 25/26', detalle: '4 lotes' }],
    marcas: ['3.420 kg/ha', '3.910 kg/ha'],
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

// Modo Cargar: lo que decís viaja a la hoja de carga del robot y Agrobot completa el resto con los datos de tu campo.
// Recién se guarda cuando confirmás.
//
// `hoja` son los renglones de la hoja: { id, dato, valor, extra?, cuenta? }
//   extra: lo que Agrobot agrega al valor que dijiste (la superficie del lote)
//   cuenta: cómo sacó un valor que nadie dijo (se ve en chico al lado)
// Cada ejemplo es una conversación en pasos:
//   { de: 'usuario', texto, marcas }                 mensaje escrito
//   { de: 'usuario', audio: { segundos, texto }, marcas }  audio que se transcribe
//     marcas: [palabras, renglón] en el orden del texto; cada una viaja a su renglón
//   { de: 'bot', texto, completa, faltan }           completa: renglones que llena Agrobot solo
//                                                    faltan: renglones que pregunta
//   { de: 'bot', texto, confirmar: true }            espera que confirmes
//   { de: 'bot', texto, hecho: true }                la carga quedó guardada
// Los números cierran con el ejemplo de Stock: 48 ha x 2 l/ha = 96 l de los 140 l de glifosato.
export const CARGAS = [
  {
    id: 'labor',
    pestana: 'Todo en orden',
    hoja: [
      { id: 'labor', dato: 'Labor', valor: 'Pulverización' },
      { id: 'fecha', dato: 'Fecha', valor: 'Hoy' },
      { id: 'lote', dato: 'Lote', valor: 'Lote 2', extra: '48 ha' },
      { id: 'insumo', dato: 'Insumo', valor: 'Glifosato' },
      { id: 'dosis', dato: 'Dosis', valor: '2 l/ha' },
      { id: 'total', dato: 'Total', valor: '96 l', cuenta: '48 ha × 2 l/ha' },
      { id: 'stock', dato: 'Stock', valor: 'Quedan 44 l', cuenta: '140 − 96' },
    ],
    pasos: [
      {
        de: 'usuario',
        texto: 'Hoy pulvericé el lote 2 con glifosato, 2 litros por hectárea.',
        marcas: [
          ['Hoy', 'fecha'],
          ['pulvericé', 'labor'],
          ['lote 2', 'lote'],
          ['glifosato', 'insumo'],
          ['2 litros por hectárea', 'dosis'],
        ],
      },
      { de: 'bot', texto: 'Listo, armé la carga con lo que me dijiste. Revisala y confirmá.', completa: ['lote', 'total', 'stock'], confirmar: true },
      { de: 'bot', texto: 'Guardada. Ya figura en el lote 2 y quedan 44 litros de glifosato.', hecho: true },
    ],
  },
  {
    id: 'falta',
    pestana: 'Falta un dato',
    hoja: [
      { id: 'labor', dato: 'Labor', valor: 'Fertilización' },
      { id: 'fecha', dato: 'Fecha', valor: 'Hoy' },
      { id: 'lote', dato: 'Lote', valor: 'Lote 3', extra: '20 ha' },
      { id: 'cultivo', dato: 'Cultivo', valor: 'Soja' },
      { id: 'insumo', dato: 'Insumo', valor: 'Urea' },
      { id: 'dosis', dato: 'Dosis', valor: '100 kg/ha' },
      { id: 'total', dato: 'Total', valor: '2.000 kg', cuenta: '20 ha × 100 kg/ha' },
    ],
    pasos: [
      {
        de: 'usuario',
        texto: 'Cargá una fertilización en la soja.',
        marcas: [
          ['fertilización', 'labor'],
          ['soja', 'cultivo'],
        ],
      },
      {
        de: 'bot',
        texto: 'Dale. Me falta saber en qué lote, con qué fertilizante y a qué dosis.',
        completa: ['fecha'],
        faltan: ['lote', 'insumo', 'dosis'],
      },
      {
        de: 'usuario',
        texto: 'En el lote 3, con urea a 100 kilos por hectárea.',
        marcas: [
          ['lote 3', 'lote'],
          ['urea', 'insumo'],
          ['100 kilos por hectárea', 'dosis'],
        ],
      },
      { de: 'bot', texto: 'Perfecto, ya está completa. Revisala y confirmá.', completa: ['lote', 'total'], confirmar: true },
      { de: 'bot', texto: 'Guardada en el lote 3.', hecho: true },
    ],
  },
  {
    id: 'audio',
    pestana: 'Por audio',
    hoja: [
      { id: 'labor', dato: 'Labor', valor: 'Siembra' },
      { id: 'fecha', dato: 'Fecha', valor: 'Hoy' },
      { id: 'lote', dato: 'Lote', valor: 'Lote 4', extra: '52 ha' },
      { id: 'cultivo', dato: 'Cultivo', valor: 'Soja' },
      { id: 'dosis', dato: 'Densidad', valor: '80 kg/ha' },
      { id: 'total', dato: 'Semilla', valor: '4.160 kg', cuenta: '52 ha × 80 kg/ha' },
      { id: 'stock', dato: 'Stock', valor: 'Quedan 2.040 kg', cuenta: '6.200 − 4.160' },
    ],
    pasos: [
      {
        de: 'usuario',
        audio: { segundos: 6, texto: 'Terminamos de sembrar el lote 4 con soja, a 80 kilos por hectárea.' },
        marcas: [
          ['sembrar', 'labor'],
          ['lote 4', 'lote'],
          ['soja', 'cultivo'],
          ['80 kilos por hectárea', 'dosis'],
        ],
      },
      { de: 'bot', texto: 'Te escuché. Revisala y confirmá.', completa: ['fecha', 'lote', 'total', 'stock'], confirmar: true },
      { de: 'bot', texto: 'Guardada. El lote 4 ya figura como sembrado.', hecho: true },
    ],
  },
]
