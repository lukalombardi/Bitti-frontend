// Lo que cada equipo hace por el productor, en sus palabras. Sale de bitti-enginering
// (presentaciones/BITTI_General y animaciones/ecosystem/scenes).
// Reglas: no nombrar sensores, placas ni radios; no dar autonomía, alcance ni resistencia, que no están medidos.
// Los números son la configuración de los equipos o resultados simulados en computadora, todavía no de campo.
// pasos[].t es el segundo del video donde empieza cada paso.
export const EQUIPOS = [
  {
    id: 'collar',
    nombre: 'Collar',
    para: 'Para tambo y rodeo',
    resumen: 'Sabés dónde está cada animal sin salir a buscarlo. Si alguno se va de la zona que marcaste, te llega el aviso.',
    escena: 'Una vaca con el collar BITTI camina por el potrero',
    cifras: [
      { n: '5 min', t: 'entre cada ubicación cuando el animal camina' },
      { n: '2 min', t: 'cerca del límite, donde presta más atención' },
      { n: '19 días', t: 'de recorrido guardado si se queda sin señal' },
    ],
    datos: [
      { k: 'Qué te resuelve', v: 'Menos horas buscando hacienda. Abrís el mapa y ves dónde está cada animal, y si camina o descansa.' },
      { k: 'Cómo sabe que se salió', v: 'El collar lleva guardado el límite de la zona y lo controla solo, sin depender de internet. Confirma tres veces seguidas antes de avisarte, para no molestarte por cualquier cosa.' },
      { k: 'Cuándo informa', v: 'Cada 15 minutos si descansa, cada 5 si camina y cada 2 si anda cerca del límite.' },
      { k: 'Si no hay señal', v: 'Guarda el recorrido y lo manda solo cuando la recupera.' },
      { k: 'Qué no hace', v: 'No da descargas, sonidos ni vibración. Te avisa a vos, y el alambrado sigue haciendo su trabajo.' },
    ],
    pasos: [
      { t: 0, titulo: 'El animal pastorea tranquilo', texto: 'El collar lo acompaña todo el día y registra si camina o descansa.' },
      { t: 8, titulo: 'Ubica al animal', texto: 'Cada pocos minutos anota dónde está. Vos lo ves en el mapa de tu campo.' },
      { t: 14, titulo: 'Conoce la zona que marcaste', texto: 'La línea naranja es tu cerca virtual. En el potrero no se ve: la lleva guardada el collar.' },
      { t: 21, titulo: 'Se acerca al límite y cruza', texto: 'Ahí mira más seguido. Antes de avisarte confirma que salió de verdad.' },
      { t: 33, titulo: 'Manda el aviso', texto: 'Sale por la red propia del campo, sin usar señal de celular.' },
      { t: 39, titulo: 'El Hub lo recibe', texto: 'Lo guarda y lo despacha primero, delante de los demás datos. El collar insiste hasta que le confirman.' },
      { t: 43.2, titulo: 'Te enterás vos', texto: 'Sabés qué animal salió y por dónde anda. Vas directo, sin recorrer todo el campo.' },
    ],
  },
  {
    id: 'estaca',
    nombre: 'Estaca Soil',
    para: 'Para riego y siembra',
    resumen: 'Te muestra cómo está el agua a la altura de las raíces, donde no se ve. Decidís el riego y la siembra con datos de tu lote.',
    escena: 'La Estaca Soil en un lote, con un corte del suelo que muestra dónde mide',
    cifras: [
      { n: '30 min', t: 'entre mediciones, de día y de noche' },
      { n: '5 min', t: 'cuando llueve o regás, durante dos horas' },
      { n: '1 a 4', t: 'profundidades, según tu cultivo y tu suelo' },
    ],
    datos: [
      { k: 'Qué te resuelve', v: 'Ver si la lluvia o el riego llegó a la raíz o quedó arriba, sin ir a hacer un pozo.' },
      { k: 'Qué mide', v: 'Humedad y temperatura del suelo a la profundidad que elijas. En la animación, a 10, 30 y 60 cm.' },
      { k: 'Dónde va', v: 'Una por ambiente, no una por hectárea: en un punto que represente al lote, lejos de la huella de las máquinas.' },
      { k: 'Cómo se lee', v: 'Comparás un día con otro y ves si el suelo se carga o se seca. Para hablar de milímetros hay que calibrarla en tu suelo.' },
      { k: 'Si algo falla', v: 'Te lo dice. Nunca inventa un valor ni manda un cero en lugar de un dato.' },
    ],
    pasos: [
      { t: 0, titulo: 'El lote, antes de la lluvia', texto: 'La estaca mide cada media hora, aunque no haya nadie en el campo.' },
      { t: 5, titulo: 'Empieza a llover', texto: 'Lo nota y pasa a medir más seguido, para no perderse cómo entra el agua.' },
      { t: 10, titulo: 'El agua baja', texto: 'Primero se moja arriba, después el medio y al final lo más hondo. Ves hasta dónde llegó.' },
      { t: 17, titulo: 'Mide en cada profundidad', texto: 'Cada punto lee el suelo que tiene al lado. Por eso importa elegir bien el lugar.' },
      { t: 23, titulo: 'Guarda la medición', texto: 'Anota humedad, temperatura y hora. Si se corta la comunicación, no se pierde.' },
      { t: 28, titulo: 'La manda al Hub', texto: 'Viaja por la red del campo y queda lista para que la veas desde donde estés.' },
    ],
  },
  {
    id: 'hub',
    nombre: 'Hub',
    para: 'Para todo el campo',
    resumen: 'Es la estación de tu campo. Junta lo que mandan collares y estacas, lo guarda y lo sube para que lo veas desde el celular.',
    escena: 'El Hub instalado al costado de la casa del campo, con la antena en alto',
    cifras: [
      { n: '1', t: 'sola conexión a internet para todos los equipos' },
      { n: '0', t: 'chips de celular en los animales y en los lotes' },
      { n: '30 días', t: 'sin internet y sin perder datos, en simulación' },
    ],
    datos: [
      { k: 'Qué te resuelve', v: 'En los lotes no hace falta señal de celular. Alcanza con tener internet en un solo punto.' },
      { k: 'Dónde va', v: 'En la casa o el galpón, donde haya luz e internet, con la antena en alto y vista al campo.' },
      { k: 'Si se corta internet', v: 'Sigue escuchando a los equipos y guarda todo. Mientras dura el corte los avisos no llegan al celular: salen primero apenas vuelve la conexión.' },
      { k: 'Qué controla', v: 'Te avisa si un equipo dejó de comunicarse, si le queda poca batería o si una medición falla.' },
      { k: 'Qué guarda', v: 'Cada dato con su hora original y sin repetidos, para que la historia del campo quede completa.' },
    ],
    pasos: [
      { t: 0, titulo: 'Todo llega al Hub', texto: 'Collares y estacas le mandan sus datos. Él los ordena, los guarda y los sube a internet.' },
      { t: 5, titulo: 'Se corta internet', texto: 'En el campo no cambia nada: los equipos siguen midiendo y mandando.' },
      { t: 9, titulo: 'Guarda todo', texto: 'Cada dato espera en el Hub con la hora en que se midió.' },
      { t: 16, titulo: 'Vuelve la conexión', texto: 'Se pone al día solo: primero los avisos, después el resto, sin repetir nada.' },
    ],
  },
  {
    id: 'relay',
    nombre: 'Relay',
    para: 'Para el fondo del campo',
    resumen: 'Suma cobertura donde el Hub no llega, para que el potrero más lejano también aparezca en tu mapa.',
    escena: 'El Relay en un mástil con panel solar, dentro de un cerco en medio del campo',
    cifras: [
      { n: '2', t: 'puntos que escuchan tu campo en vez de uno' },
      { n: '1', t: 'solo dato, aunque lo escuchen los dos' },
      { n: 'Sol', t: 'como energía: va lejos de la casa y del enchufe' },
    ],
    datos: [
      { k: 'Qué te resuelve', v: 'Que un campo grande no tenga zonas sin datos por estar lejos de la casa.' },
      { k: 'Cómo trabaja', v: 'Escucha a los collares y estacas que tiene cerca y le pasa todo al Hub.' },
      { k: 'Dónde va', v: 'En un punto alto, con vista al Hub, con su propio panel solar y un cerco para que la hacienda no se rasque.' },
      { k: 'Si lo escuchan los dos', v: 'El Hub reconoce que es el mismo dato y guarda uno solo.' },
      { k: '¿Lo necesitás?', v: 'No siempre. Primero medimos hasta dónde llega el Hub en tu campo y con eso definimos si hace falta.' },
    ],
    pasos: [
      { t: 0, titulo: 'Hasta dónde llega el Hub', texto: 'La mancha verde es la zona que cubre. En un campo grande puede quedar una parte afuera.' },
      { t: 6, titulo: 'El Relay suma otra zona', texto: 'Se instala donde hace falta y cubre la parte que faltaba, en azul.' },
      { t: 15, titulo: 'Escucha y le pasa los datos al Hub', texto: 'Recibe a los equipos que tiene cerca y manda todo a la casa.' },
      { t: 21, titulo: 'Un solo campo, completo', texto: 'Lo del fondo llega igual que lo de al lado de la casa. Vos ves todo junto.' },
    ],
  },
]
