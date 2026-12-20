// Lo primordial de cada equipo, sacado de sus manuales.
// Son prototipos: los números son de diseño y cálculo, todavía no de campo.
export const EQUIPOS = [
  {
    id: 'estaca',
    nombre: 'Estaca',
    para: 'Para riego y siembra',
    resumen: 'El sensor mide la humedad del suelo a 10, 30 y 60 cm para orientar el riego y la siembra.',
    datos: [
      { k: 'Qué mide', v: 'Humedad del suelo a 10, 30 y 60 cm, temperatura del suelo y del aire, y humedad del aire.' },
      { k: 'Cada cuánto', v: 'Cada 30 minutos. Se puede ajustar de 5 minutos a 24 horas.' },
      { k: 'Energía', v: 'Una pila de 3,6 V, sin panel ni enchufe. Calculamos unos 7 años.' },
      { k: 'Cómo llega el dato', v: 'Por radio LoRaWAN a 915 MHz hasta la estación del campo. Sin chip ni wifi.' },
      { k: 'En la siembra', v: 'El cabezal se retira y la sonda queda al ras del suelo.' },
    ],
  },
  {
    id: 'collar',
    nombre: 'Collar',
    para: 'Para tambo y rodeo',
    resumen: 'El collar GPS ubica a cada animal y te avisa si sale de la cerca virtual que dibujaste.',
    datos: [
      { k: 'Qué manda', v: 'Dónde está el animal, cuánto se mueve y cuánta batería le queda.' },
      { k: 'Cada cuánto', v: 'Cada 5 minutos, y también cuando cambia de estado. Sin señal, lo guarda y lo manda después.' },
      { k: 'Cercado virtual', v: 'Cerca del borde suena y guía al animal hacia adentro. El pulso viene desactivado.' },
      { k: 'Energía', v: 'Dos paneles solares y dos celdas recargables. Calculamos unos 94 días sin sol.' },
      { k: 'Peso', v: 'Unos 950 g en total, con contrapeso para que los paneles queden arriba.' },
    ],
  },
  {
    id: 'estacion',
    nombre: 'Estación',
    para: 'Para todo el campo',
    resumen: 'Recibe los datos por radio y los sube a internet. Los lotes no necesitan señal de celular.',
    datos: [
      { k: 'Qué hace', v: 'Escucha por radio a estacas y collares, hasta 8 canales a la vez, y lo sube por 4G.' },
      { k: 'Dónde va', v: 'En un mástil de 12 m, con la antena por encima de los obstáculos.' },
      { k: 'Sin internet', v: 'Guarda todo hasta 30 días y lo manda cuando vuelve la señal.' },
      { k: 'Energía', v: 'Panel solar de 100 W y batería para unos 3 días sin sol.' },
      { k: 'Alcance', v: 'Varios kilómetros. Lo medimos en cada campo durante las pruebas.' },
    ],
  },
]
