// Página "Materiales" (🧩): actividades que elaboró el equipo en otras plataformas (en el informe: Genially, LearningApps y
// Google Forms). En la app solo se muestra el título de cada actividad, sin nombres de herramientas.
// Son opcionales: la ruta, las estrellas y el certificado no dependen de ellas.
// `embed`: se abre dentro de la app (frame-src de netlify.toml permite view.genially.com, learningapps.org y docs.google.com).
// `link` (opcional): dirección para "Abrir en otra pestaña" cuando difiere de `embed`.
// `image`: imagen propia del equipo (infografía) que se ve dentro de la ventana; `alt` la describe.
// La autoevaluación es anónima: no pide nombre, correo ni cuenta.

export const MATERIALS = [
  {
    id: 'order',
    emoji: '🪐',
    title: 'Ordena los planetas desde el Sol',
    text: 'Arrastra las tarjetas para ordenar los 8 planetas, del más cercano al más lejano.',
    when: 'Después de la Misión 1',
    embed: 'https://learningapps.org/watch?v=pcmwkqxgj26',
  },
  {
    id: 'match',
    emoji: '🔗',
    title: 'Une cada planeta con su dato',
    text: 'Arrastra cada planeta hasta el dato que lo describe.',
    when: 'Después de la Misión 2',
    embed: 'https://learningapps.org/watch?v=py8zyf4dc26',
  },
  {
    id: 'crossword',
    emoji: '🧩',
    title: 'Crucigrama del cielo',
    text: 'Resuelve el crucigrama sobre los movimientos de la Tierra, la Luna y los eclipses.',
    when: 'Después de la Misión 3',
    embed: 'https://learningapps.org/watch?v=py4w6i8p526',
  },
  {
    id: 'mission',
    emoji: '🚀',
    title: '¡Misión Sistema Solar!',
    text: 'Curiosidades del Sol, los planetas y la gravedad para poner a prueba tus ideas.',
    when: 'Después de la Misión 4',
    embed: 'https://view.genially.com/6b187e5cf875932b80c8944e',
  },
  {
    id: 'myth',
    emoji: '🧠',
    title: '¿Mito o realidad?',
    text: 'Arrastra cada frase al grupo correcto: ¿es un mito o es una realidad?',
    when: 'Antes del examen',
    embed: 'https://learningapps.org/watch?v=p2vymwr0j26',
  },
  {
    id: 'infographic',
    emoji: '🖼️',
    title: '¡Mitos vs. Realidad del Sistema Solar!',
    text: 'Una infografía con 8 ideas: descubre cuáles son mitos y cuál es la realidad.',
    when: 'Para repasar',
    image: '/img/infografia-mitos.webp',
    alt: 'Infografía «¡Mitos vs. Realidad del Sistema Solar!». 1. Mito: la Luna tiene luz propia. Realidad: refleja la luz del Sol. 2. Mito: de noche el Sol se apaga. Realidad: la Tierra gira sobre sí misma y la mitad que no mira al Sol tiene noche. 3. Mito: Plutón es uno de los 8 planetas. Realidad: es un planeta enano desde 2006. 4. Mito: Júpiter es más grande que el Sol. Realidad: en el Sol caben 109 Tierras en fila; en Júpiter, solo 11. 5. Mito: con lentes oscuros puedes mirar el Sol. Realidad: nunca mires el Sol directamente, puede dañar tus ojos. 6. Mito: en la Luna pesarías lo mismo. Realidad: la gravedad de la Luna es 6 veces menor. 7. Mito: los planetas gigantes tienen suelo de roca. Realidad: Júpiter, Saturno, Urano y Neptuno no tienen suelo sólido. 8. Verdad: el Sol es una estrella, una enorme bola de gas que da luz y calor.',
  },
  {
    id: 'self',
    emoji: '💬',
    title: '¿Cómo te fue en la misión?',
    text: 'Marca qué tan seguro te sientes con cada tema. Es anónimo: no pide nombre ni correo.',
    when: 'Al terminar todo',
    embed: 'https://docs.google.com/forms/d/e/1FAIpQLSf8vUDbwEXPDm1LtjluOEvi0ksBYphqGBnMMIgqSdYcfNN2uw/viewform?embedded=true',
    link: 'https://docs.google.com/forms/d/e/1FAIpQLSf8vUDbwEXPDm1LtjluOEvi0ksBYphqGBnMMIgqSdYcfNN2uw/viewform',
  },
];

export const MATERIAL_BY_ID = Object.fromEntries(MATERIALS.map((m) => [m.id, m]));
export const TOTAL_MATERIALS = MATERIALS.length;

// Juego extra que se ofrece en el Cierre de cada misión
export const MISSION_PRACTICE = { orbital: 'order', sorter: 'match', eclipse: 'crossword', gravity: 'mission' };

// Insignia "Explorador curioso": se gana con solo abrir todos los materiales. Es un premio extra:
// no cambia lo que pide el certificado.
export const CURIOUS_BADGE = { emoji: '🧩', title: 'Explorador curioso' };

// Cuántos materiales distintos se abrieron (ignora ids que ya no existan)
export const countOpened = (extrasOpened = []) => extrasOpened.filter((id) => MATERIAL_BY_ID[id]).length;
