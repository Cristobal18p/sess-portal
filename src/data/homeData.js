// Página de inicio (introductoria). Contenido aprobado el 12 dic 2026. Sin voz (fuera de las misiones).

export const GENERAL_GOAL = 'Vas a descubrir cómo es el Sistema Solar y cómo se mueven el Sol, los planetas y la Luna.';

// Objetivos O1–O4 (PLAN_DEV §2)
export const GOALS = [
  { id: 'o1', emoji: '☀️', text: 'Reconocer al Sol y nombrar los 8 planetas en orden.' },
  { id: 'o2', emoji: '🪨', text: 'Diferenciar los planetas de roca de los gigantes de gas.' },
  { id: 'o3', emoji: '🌗', text: 'Explicar el día, la noche, las fases de la Luna y los eclipses.' },
  { id: 'o4', emoji: '⚖️', text: 'Comparar el tamaño y la gravedad de los planetas.' },
];

// Tema y actividad de cada parada (los títulos y emojis vienen de STOPS)
export const TOPICS = {
  orbital: { topic: 'El Sol y los 8 planetas', doing: 'Mover los planetas en sus órbitas y ordenarlos.' },
  sorter: { topic: 'Planetas de roca y gigantes de gas', doing: 'Separar los planetas según cómo son.' },
  eclipse: { topic: 'Día, noche, fases de la Luna y eclipses', doing: 'Mover la Luna y la Tierra para crear eclipses.' },
  gravity: { topic: 'Tamaño y gravedad', doing: 'Pesar a Astro y saltar en cada planeta.' },
  activity: { topic: 'Repaso', doing: 'Decidir si cada frase es verdad o mito.' },
  exam: { topic: 'Todo lo aprendido', doing: '10 preguntas y, si apruebas, tu certificado 🏅.' },
};

// Los 4 pasos de cada misión (los títulos y emojis vienen de MISSION_STEPS)
export const STEP_INFO = {
  launch: 'Astro te cuenta una historia y te hace una pregunta.',
  explore: 'Pruebas libremente, sin equivocarte.',
  challenges: '3 niveles para ganar ⭐.',
  closing: 'Ves lo que descubriste y un video real del espacio.',
};

// ¿Sabías que…? Datos extra que no se repiten en las misiones ni en el examen.
export const FUN_FACTS = [
  {
    id: 'light',
    emoji: '☀️',
    question: '¿Cuánto tarda en llegar la luz del Sol?',
    answer: 'Unos 8 minutos. ¡La luz que ves ahora salió del Sol hace 8 minutos!',
  },
  {
    id: 'volcano',
    emoji: '🌋',
    question: '¿Dónde está el volcán más alto?',
    answer: 'En Marte: el monte Olimpo es más de dos veces más alto que el monte Everest.',
  },
  {
    id: 'venus',
    emoji: '🐢',
    question: '¿Dónde un día dura más que un año?',
    answer: 'En Venus: gira tan despacio que da la vuelta al Sol antes de dar una vuelta sobre sí mismo.',
  },
  {
    id: 'steps',
    emoji: '👣',
    question: '¿Cuánto duran las huellas en la Luna?',
    answer: 'Millones de años, porque allí no hay viento ni lluvia que las borre.',
  },
  { id: 'sun', emoji: '🔆', question: '¿Cuántas Tierras caben en el Sol?', answer: '¡Más de un millón!' },
  { id: 'neptune', emoji: '🧊', question: '¿Cuánto dura un año en Neptuno?', answer: 'Unos 165 años de la Tierra.' },
];
