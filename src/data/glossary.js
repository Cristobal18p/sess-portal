// Palabras que pueden ser nuevas para un niño de 10 años.
// En los textos de las misiones se marcan con [[id]] o [[id|texto visible]];
// <RichText> las convierte en palabras con definición y la voz lee solo el texto.

export const GLOSSARY = {
  estrella: { word: 'estrella', icon: '⭐', text: 'Bola de gas gigante que produce su propia luz y calor.' },
  planeta: { word: 'planeta', icon: '🪐', text: 'Cuerpo grande y redondo que gira alrededor de una estrella.' },
  orbita: { word: 'órbita', icon: '🔄', text: 'Camino que sigue un planeta alrededor del Sol.' },
  rotacion: { word: 'rotación', icon: '🌍', text: 'La Tierra gira sobre sí misma. Una vuelta es un día.' },
  traslacion: { word: 'traslación', icon: '☀️', text: 'La Tierra viaja alrededor del Sol. Una vuelta es un año.' },
  peso: { word: 'peso', icon: '⚖️', text: 'Qué tan fuerte te atrae la gravedad de un planeta. Cambia de un planeta a otro.' },
  gravedad: { word: 'gravedad', icon: '🧲', text: 'Fuerza que nos atrae hacia el suelo de un planeta.' },
  eclipse: { word: 'eclipse', icon: '🌑', text: 'Cuando un astro tapa la luz que llega a otro.' },
  fase: { word: 'fase lunar', icon: '🌓', text: 'La forma iluminada de la Luna que vemos desde la Tierra.' },
  rocoso: { word: 'rocoso', icon: '🪨', text: 'Planeta de roca y metal, con suelo firme.' },
  gaseoso: { word: 'gigante gaseoso', icon: '🌪️', text: 'Planeta enorme de gas, sin suelo firme.' },
  creciente: { word: 'cuarto creciente', icon: '🌓', text: 'Fase en que vemos iluminada la mitad derecha de la Luna: está creciendo.' },
  menguante: { word: 'cuarto menguante', icon: '🌗', text: 'Fase en que vemos iluminada la mitad izquierda de la Luna: se está achicando.' },
  asteroide: { word: 'asteroide', icon: '☄️', text: 'Roca que gira alrededor del Sol, mucho más chica que un planeta.' },
};

export const TERM_PATTERN = /\[\[([a-z]+)(?:\|([^\]]+))?\]\]/g;

// Texto limpio, sin marcas del glosario (para la voz, títulos y etiquetas).
export function plainText(text) {
  return String(text ?? '').replace(TERM_PATTERN, (_, id, shown) => shown ?? GLOSSARY[id]?.word ?? id);
}
