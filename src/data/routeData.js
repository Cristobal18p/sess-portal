// Paradas de la ruta de exploración, en el orden en que se abren.
// El contenido detallado de cada misión vive en missionsData.js.

export const MISSION_IDS = ['orbital', 'sorter', 'eclipse', 'gravity'];

export const STOPS = [
  {
    id: 'orbital',
    kind: 'mission',
    number: 1,
    title: 'Explorador Orbital',
    short: 'Conoce al Sol y a los 8 planetas',
    emoji: '🪐',
    color: '#38BDF8',
    path: '/mision/orbital',
  },
  {
    id: 'sorter',
    kind: 'mission',
    number: 2,
    title: 'Clasificador de planetas',
    short: '¿Roca o gas? Descúbrelo',
    emoji: '🪨',
    color: '#F59E0B',
    path: '/mision/sorter',
  },
  {
    id: 'eclipse',
    kind: 'mission',
    number: 3,
    title: 'Laboratorio de eclipses',
    short: 'Día, noche, fases y eclipses',
    emoji: '🌗',
    color: '#A78BFA',
    path: '/mision/eclipse',
  },
  {
    id: 'gravity',
    kind: 'mission',
    number: 4,
    title: 'Báscula de gravedad',
    short: '¿Cuánto pesarías en otro planeta?',
    emoji: '⚖️',
    color: '#34D399',
    path: '/mision/gravity',
  },
  {
    id: 'activity',
    kind: 'activity',
    number: 5,
    title: '¿Mito o realidad?',
    short: 'Pon a prueba lo que sabes',
    emoji: '🧠',
    color: '#F472B6',
    path: '/actividad',
  },
  {
    id: 'exam',
    kind: 'exam',
    number: 6,
    title: 'Examen final',
    short: 'Demuestra que eres explorador',
    emoji: '📝',
    color: '#FBBF24',
    path: '/examen',
  },
];

export const STOP_BY_ID = Object.fromEntries(STOPS.map((s) => [s.id, s]));

export const MISSION_STEPS = [
  { key: 'launch', number: 1, title: 'Despegue', emoji: '🚀' },
  { key: 'explore', number: 2, title: 'Explora', emoji: '🔭' },
  { key: 'challenges', number: 3, title: 'Retos', emoji: '🎯' },
  { key: 'closing', number: 4, title: 'Cierre', emoji: '🏁' },
];

export const TOTAL_STARS = MISSION_IDS.length * 3;
