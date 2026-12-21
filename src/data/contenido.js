// Textos y datos de contacto. Los datos de contacto son placeholders hasta tener los reales.

export const CONTACTO = {
  whatsapp: '', // ej. '5493410000000' (solo números, con código de país)
  whatsappVisible: 'WhatsApp a confirmar',
  email: '', // ej. 'hola@bitti.ar'
  emailVisible: 'Email a confirmar',
}

export const PASOS = [
  {
    titulo: 'Mide',
    texto: 'La estaca toma la humedad del suelo en el lote y el collar sigue a cada animal, todo el día.',
  },
  {
    titulo: 'Transmite',
    texto: 'Mandan los datos por radio a la estación BITTI, que los sube a internet. En el lote no hace falta señal de celular.',
  },
  {
    titulo: 'Te avisa',
    texto: 'Si algo se sale de lo normal te llega el aviso al celular, y lo ves marcado en el mapa de tu campo.',
  },
]

export const DISPOSITIVOS = [
  {
    id: 'estaca',
    nombre: 'Estaca',
    para: 'Para riego y siembra',
    texto: 'Se clava en el lote y mide la humedad del suelo a 10, 30 y 60 cm, más la temperatura. Funciona a pila: sin enchufe, panel ni chip.',
  },
  {
    id: 'collar',
    nombre: 'Collar',
    para: 'Para tambo y rodeo',
    texto: 'Cada 5 minutos manda dónde está el animal y cuánto se mueve. Si sale del área que marcaste, te avisa. Sin señal, guarda los datos y los manda después.',
  },
  {
    id: 'estacion',
    nombre: 'Estación',
    para: 'Para todo el campo',
    texto: 'Va en un punto alto del campo. Recibe lo que mandan estacas y collares y lo sube a internet para que lo veas desde donde estés.',
  },
]

export const GESTION = [
  { nombre: 'Campañas', texto: 'Abrí cada campaña con su cultivo y seguila de la siembra a la cosecha.' },
  { nombre: 'Lotes', texto: 'Cada lote con su superficie, su historia y lo que pasa hoy en el suelo.' },
  { nombre: 'Labores', texto: 'Siembras, pulverizaciones y fertilizaciones, con insumos y dosis. El stock se descuenta solo.' },
  { nombre: 'Percances', texto: 'Granizo, plagas o una helada: registralos en el momento y quedan en la historia del lote.' },
  { nombre: 'Rinde', texto: 'Compará lotes y campañas para saber qué funcionó y qué no.' },
]

export const PREGUNTAS = [
  {
    p: '¿Necesito señal de celular en el campo?',
    r: 'En los lotes no. Estacas y collares mandan sus datos por radio de largo alcance hasta la estación BITTI. La estación sí necesita conexión a internet para subirlos.',
  },
  {
    p: '¿Puedo usar BITTI sin los dispositivos?',
    r: 'Sí. La gestión de campañas, lotes, labores, percances y rinde funciona sola. Los dispositivos suman los datos que hoy tenés que ir a buscar al campo.',
  },
  {
    p: '¿Ya se pueden comprar la estaca y el collar?',
    r: 'Todavía no. Los estamos desarrollando y buscamos productores que quieran sumarse a las primeras pruebas en su campo. Si te interesa, escribinos.',
  },
  {
    p: '¿Qué le puedo preguntar al Agrobot?',
    r: 'Cosas de tu campo: cómo está la humedad de un lote, dónde está un animal, cuánto rindió una campaña o cómo cargar una labor. Contesta con tus datos, no con respuestas genéricas.',
  },
  {
    p: '¿Puedo ver varios campos?',
    r: 'Sí. Al entrar ves un mapa con todos tus campos y sus alertas, y desde arriba cambiás de uno a otro.',
  },
  {
    p: '¿Cuánto cuesta?',
    r: 'Estamos definiendo los planes junto con los productores de las primeras pruebas. Quienes se sumen ahora van a tener condiciones especiales.',
  },
]

// `foto`: retrato cuadrado con fondo transparente en public/. El fondo de color y el ícono los pone Nosotros.css.
export const EQUIPO = [
  {
    nombre: 'Luca Lombardi',
    cargo: 'CTO',
    icono: 'chip',
    rol: 'Software y plataforma',
    texto: 'Convierte los problemas reales de los productores en software: diseña y desarrolla la plataforma de BITTI, desde la gestión y Mi campo hasta el Agrobot, y la traduce en información clara y fácil de usar para el productor.',
    foto: '/equipo/luca.webp',
  },
  {
    nombre: 'Juan Cruz Petazzi',
    cargo: 'CPO',
    icono: 'engranaje',
    rol: 'Hardware e ingeniería de equipos',
    texto: 'Diseña y desarrolla los equipos de BITTI: el collar, la estaca y la estación. Se ocupa de la electrónica, la conectividad LoRa y los prototipos, para que la tecnología aguante las condiciones reales del campo.',
    foto: '/equipo/juan.webp',
  },
  {
    nombre: 'Agustín Renzi',
    cargo: 'CEO',
    icono: 'maletin',
    rol: 'Estrategia, negocio e impacto',
    texto: 'Releva con productores los problemas reales del negocio y los lleva al producto. Dirige el marketing, las redes y las relaciones institucionales, cuida el impacto social de BITTI y participa en el desarrollo del software.',
    foto: '/equipo/agustin.webp',
  },
]
