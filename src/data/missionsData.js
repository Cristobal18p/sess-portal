// Contenido de cada misión (historia, descubrimientos, retos y cierre).
// Se completa módulo por módulo: M1 y M2 (día 2), M3 (día 3), M4 (día 4).
// Regla: cada texto tiene un id estable; ningún dato se repite en dos lugares (PLAN_DEV.md §3.7).

const orbital = {
  id: 'orbital',
  ready: true,

  story: {
    image: '/img/mision1-despegue.webp',
    imageAlt: 'Un cohete despega desde la Tierra hacia el Sol y los planetas.',
    frames: [
      { id: 'orb-story-1', text: 'Astro despega desde la Tierra rumbo al espacio.' },
      {
        id: 'orb-story-2',
        text: 'A lo lejos ve una luz enorme y muchos mundos girando.',
        image: '/img/mision1-escena2.webp',
        imageAlt: 'El cohete vuela hacia un Sol brillante con planetas girando a su alrededor.',
      },
      {
        id: 'orb-story-3',
        text: '¿Quiénes son? ¿En qué orden van? ¡Vamos a descubrirlo!',
        image: '/img/mision1-escena3.webp',
        imageAlt: 'Ocho planetas desordenados con signos de pregunta y el cohete con una lupa.',
      },
    ],
  },

  curiosity: {
    id: 'orb-curiosity',
    question: '¿Cuántos planetas crees que giran alrededor del Sol?',
    options: [
      { id: '5', label: '5' },
      { id: '8', label: '8' },
      { id: '12', label: '12' },
    ],
    reply: { id: 'orb-curiosity-reply', text: '¡Buena idea! Vamos a comprobarlo.' },
  },

  explore: {
    intro: { id: 'orb-explore-intro', text: 'Toca el Sol y cada [[planeta]] para descubrirlos.' },
    done: { id: 'orb-explore-done', text: '¡Descubriste los 9! Ahora pon a prueba lo que sabes.' },
    note: 'Los tamaños y las distancias no están a escala.',
  },

  // body: cuerpo del simulador que revela este descubrimiento
  discoveries: [
    {
      id: 'orb-sun',
      body: 'sun',
      icon: '☀️',
      title: 'El Sol es una [[estrella]]',
      text: 'Una bola de gas ardiente que da luz y calor a todos los planetas.',
      journalHint: 'Toca lo que está en el centro.',
    },
    {
      id: 'orb-mercury',
      body: 'mercury',
      icon: '🪨',
      title: 'Mercurio, el más cercano al Sol',
      text: 'Es pequeño: de día quema y de noche se congela.',
      journalHint: 'Busca el más pegado al Sol.',
    },
    {
      id: 'orb-venus',
      body: 'venus',
      icon: '🔥',
      title: 'Venus, el más caliente',
      text: 'Sus nubes atrapan el calor; es más caliente que Mercurio.',
      journalHint: 'Es el segundo desde el Sol.',
    },
    {
      id: 'orb-earth',
      body: 'earth',
      icon: '🌍',
      title: 'La Tierra, nuestro hogar',
      text: 'El único planeta conocido con agua líquida y vida.',
      journalHint: 'Busca el planeta azul y verde.',
    },
    {
      id: 'orb-mars',
      body: 'mars',
      icon: '🔴',
      title: 'Marte, el planeta rojo',
      text: 'Su suelo tiene polvo de hierro oxidado, como un clavo viejo.',
      journalHint: 'Busca el planeta rojizo.',
    },
    {
      id: 'orb-jupiter',
      body: 'jupiter',
      icon: '🟠',
      title: 'Júpiter, el más grande',
      text: 'Dentro de él cabrían más de 1.000 Tierras.',
      journalHint: 'Busca el planeta más grande.',
    },
    {
      id: 'orb-saturn',
      body: 'saturn',
      icon: '🪐',
      title: 'Saturno, el de los anillos',
      text: 'Sus anillos son pedazos de hielo y roca.',
      journalHint: 'Busca el que tiene anillos.',
    },
    {
      id: 'orb-uranus',
      body: 'uranus',
      icon: '🔄',
      title: 'Urano, el que gira de lado',
      text: 'Rueda acostado mientras viaja alrededor del Sol.',
      journalHint: 'Es el séptimo desde el Sol.',
    },
    {
      id: 'orb-neptune',
      body: 'neptune',
      icon: '💨',
      title: 'Neptuno, el más lejano',
      text: 'Es azul, helado y tiene los vientos más fuertes.',
      journalHint: 'Busca el último de todos.',
    },
  ],

  challenges: [
    {
      level: 1,
      title: 'Ordena los planetas',
      intro: { id: 'orb-l1-intro', text: 'Toca un planeta y luego su [[orbita|órbita]]. ¡Ordena los 8!' },
      hints: [
        { id: 'orb-l1-hint-1', text: 'Empieza por el más cercano al Sol.' },
        { id: 'orb-l1-hint-2', text: 'Después de la Tierra viene el planeta rojo.' },
        { id: 'orb-l1-hint-3', text: 'Mira, te señalo cuál va en la órbita que brilla.' },
      ],
      done: { id: 'orb-l1-done', text: '¡Ordenaste los 8 planetas! Ganaste una estrella.' },
    },
    {
      level: 2,
      title: '¿Quién llega primero?',
      intro: { id: 'orb-l2-intro', text: 'Salen juntos. ¿Quién completa primero su vuelta?' },
      hints: [
        { id: 'orb-l2-hint-1', text: 'Mira cuál tiene la [[orbita|órbita]] más corta.' },
        { id: 'orb-l2-hint-2', text: 'El más cercano al Sol viaja más rápido.' },
        { id: 'orb-l2-hint-3', text: 'Te señalo al ganador. ¡Tócalo!' },
      ],
      idea: { id: 'orb-l2-idea', text: '¡Los planetas cercanos al Sol dan la vuelta más rápido!' },
      done: { id: 'orb-l2-done', text: '¡Excelente predicción! Ganaste otra estrella.' },
    },
    {
      level: 3,
      title: '¿Quién soy?',
      intro: { id: 'orb-l3-intro', text: 'Escucha la adivinanza y toca el planeta correcto.' },
      hints: [
        { id: 'orb-l3-hint-1', text: 'Lee otra vez la adivinanza con calma.' },
        { id: 'orb-l3-hint-2', text: 'Revisa tu diario 📓: ahí está la respuesta.' },
        { id: 'orb-l3-hint-3', text: 'Te señalo el planeta. ¡Tócalo!' },
      ],
      riddles: [
        { id: 'orb-riddle-1', answer: 'venus', text: 'Estoy entre Mercurio y la Tierra, y soy más caliente que los dos.' },
        { id: 'orb-riddle-2', answer: 'mars', text: 'Soy el vecino de afuera de la Tierra. Si me pisaras, tus zapatos quedarían rojos.' },
        { id: 'orb-riddle-3', answer: 'uranus', text: 'Voy justo después del planeta de los anillos y ruedo como una pelota.' },
        { id: 'orb-riddle-4', answer: 'neptune', text: 'Después de mí no hay más planetas. Allí un sombrero volaría más rápido que un avión.' },
      ],
      done: { id: 'orb-l3-done', text: '¡Adivinaste todo! Tienes las 3 estrellas.' },
    },
  ],

  closing: {
    recap: (answer) =>
      answer === '8'
        ? '¡Lo pensaste bien! Son 8 planetas y ahora sabes su orden.'
        : `Antes pensabas que había ${answer} planetas. Ahora sabes que son 8.`,
    keyDiscoveries: ['orb-sun', 'orb-jupiter', 'orb-neptune'],
    done: { id: 'orb-done', text: '¡Misión cumplida, explorador orbital!' },
  },
};

const pending = (id) => ({ id, ready: false, discoveries: [] });

export const MISSIONS = {
  orbital,
  sorter: pending('sorter'),
  eclipse: pending('eclipse'),
  gravity: pending('gravity'),
};

export const TOTAL_DISCOVERIES = Object.values(MISSIONS).reduce(
  (sum, m) => sum + m.discoveries.length,
  0,
);

export const discoveryById = (missionId, discoveryId) =>
  MISSIONS[missionId].discoveries.find((d) => d.id === discoveryId);
