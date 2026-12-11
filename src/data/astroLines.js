// Frases generales de Astro. Cada frase tiene un id estable y ≤ 12 palabras.

export const ASTRO = {
  hello: { id: 'astro-hello', text: '¡Hola! Soy Astro. ¿Exploramos juntos el Sistema Solar?' },
  homeInvite: { id: 'astro-home-invite', text: 'Toca ¡Comenzar! y despegamos juntos.' },
  welcomeBack: { id: 'astro-welcome-back', text: '¡Hola de nuevo! Seguimos donde nos quedamos.' },
  mapIntro: { id: 'astro-map-intro', text: 'Este es nuestro mapa. Las paradas se abren en orden.' },
  mapNext: (title) => ({ id: null, text: `Nuestra próxima parada: ${title}. ¡Vamos!` }),
  mapLocked: (prevTitle) => ({ id: null, text: `¡Casi! Primero terminemos ${prevTitle}.` }),
  mapDone: { id: 'astro-map-done', text: '¡Completaste toda la ruta! Eres un gran explorador.' },
  missionSoon: { id: 'astro-mission-soon', text: 'Estoy preparando esta misión. ¡Muy pronto!' },
  stepLocked: { id: 'astro-step-locked', text: 'Primero terminemos el paso anterior.' },
  exitWarning: { id: 'astro-exit-warning', text: 'Si sales ahora, perderás este avance. ¿Seguro?' },
  noStorage: { id: 'astro-no-storage', text: 'Hoy no podré recordar tu avance si cierras la página.' },
  journalEmpty: { id: 'astro-journal-empty', text: 'Tu diario está vacío. ¡Explora para llenarlo!' },
  resetConfirm: { id: 'astro-reset-confirm', text: '¿Borramos todo y empezamos de nuevo?' },
  aboutIntro: { id: 'astro-about-intro', text: 'Aquí te cuento cómo llega esta app a tu pantalla.' },
};

export const ONBOARDING = [
  {
    id: 'onb-1',
    emoji: '👋',
    title: '¡Hola! Soy Astro',
    text: 'Vamos a explorar el Sistema Solar juntos.',
  },
  {
    id: 'onb-2',
    emoji: '🔭',
    title: 'Toca, mueve y prueba',
    text: 'Lo que descubras se guarda en tu diario.',
  },
  {
    id: 'onb-3',
    emoji: '🏅',
    title: 'Misiones en orden',
    text: 'Completa cada parada del mapa y gana tu certificado.',
  },
];
