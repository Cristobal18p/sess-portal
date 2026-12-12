// Cuerpos del Sistema Solar para los simuladores.
// Tamaños y distancias NO están a escala: están pensados para verse y tocarse bien en pantalla.
// La velocidad sí respeta la idea clave: cuanto más lejos del Sol, más tarda en dar la vuelta.

export const SUN = {
  id: 'sun',
  name: 'Sol',
  size: 44,
  colors: ['#FDE68A', '#F59E0B'],
};

export const PLANETS = [
  { id: 'mercury', name: 'Mercurio', type: 'rocky', order: 1, size: 9, colors: ['#D6D3D1', '#78716C'] },
  { id: 'venus', name: 'Venus', type: 'rocky', order: 2, size: 13, colors: ['#FDE7B0', '#D97706'] },
  { id: 'earth', name: 'Tierra', type: 'rocky', order: 3, size: 14, colors: ['#60A5FA', '#1D4ED8'], land: '#22C55E' },
  { id: 'mars', name: 'Marte', type: 'rocky', order: 4, size: 11, colors: ['#FB923C', '#B91C1C'] },
  { id: 'jupiter', name: 'Júpiter', type: 'giant', order: 5, size: 30, colors: ['#FCD9B6', '#C2410C'], bands: true },
  { id: 'saturn', name: 'Saturno', type: 'giant', order: 6, size: 24, colors: ['#FEF3C7', '#CA8A04'], rings: true },
  { id: 'uranus', name: 'Urano', type: 'giant', order: 7, size: 18, colors: ['#CFFAFE', '#22D3EE'], tilted: true },
  { id: 'neptune', name: 'Neptuno', type: 'giant', order: 8, size: 17, colors: ['#93C5FD', '#1E40AF'] },
];

export const BODIES = [SUN, ...PLANETS];

// Misión 4 · Datos reales (NASA), comparados con la Tierra = 1.
// gravity: gravedad en la superficie (o en la parte alta de las nubes, en los gigantes).
// diameter: cuántas Tierras de ancho mide.
export const REAL = {
  mercury: { gravity: 0.38, diameter: 0.38 },
  venus: { gravity: 0.9, diameter: 0.95 },
  earth: { gravity: 1, diameter: 1 },
  mars: { gravity: 0.38, diameter: 0.53 },
  jupiter: { gravity: 2.53, diameter: 11.2 },
  saturn: { gravity: 1.06, diameter: 9.45 },
  uranus: { gravity: 0.9, diameter: 4.01 },
  neptune: { gravity: 1.14, diameter: 3.88 },
};
export const weightOn = (id, earthKg) => Math.round(earthKg * REAL[id].gravity * 10) / 10;
export const jumpOn = (id) => Math.round(30 / REAL[id].gravity); // cm, si en la Tierra saltas 30 cm
export const ROCKY = PLANETS.filter((p) => p.type === 'rocky');
export const GIANTS = PLANETS.filter((p) => p.type === 'giant');

// Nombre de cada grupo (Misión 2)
export const GROUPS = {
  rocky: { id: 'rocky', name: 'Rocosos', icon: '🪨', color: '#F59E0B' },
  giant: { id: 'giant', name: 'Gigantes de gas', icon: '🌪️', color: '#38BDF8' },
};
export const BODY_BY_ID = Object.fromEntries(BODIES.map((b) => [b.id, b]));

// Ordinal en palabras (la voz los lee mejor que "3.º")
export const ORDINAL_WORDS = ['', 'primer', 'segundo', 'tercer', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo'];

// Tiempo (segundos) que tarda cada planeta en dar una vuelta en el simulador.
// Sigue la proporción de Kepler sobre su posición: los de afuera van mucho más lento.
const BASE_PERIOD = 4;
export const periodOf = (planet) => BASE_PERIOD * planet.order ** 1.5;

// Fotos reales (dominio público de la NASA). Se guardan optimizadas en public/img/planetas/.
export const PHOTOS = {
  sun: { src: '/img/planetas/sol.webp', credit: 'NASA/SDO', nasaId: 'GSFC_20171208_Archive_e001435' },
  mercury: { src: '/img/planetas/mercurio.webp', credit: 'NASA/JHUAPL/Carnegie (MESSENGER)', nasaId: 'PIA15160' },
  venus: { src: '/img/planetas/venus.webp', credit: 'NASA/JPL-Caltech (Mariner 10)', nasaId: 'PIA23791' },
  earth: { src: '/img/planetas/tierra.webp', credit: 'NASA (Apolo 17)', nasaId: 'as17-148-22727' },
  mars: { src: '/img/planetas/marte.webp', credit: 'NASA/ESA (Hubble)', nasaId: 'PIA04591' },
  jupiter: { src: '/img/planetas/jupiter.webp', credit: 'NASA/JPL/Univ. de Arizona (Cassini)', nasaId: 'PIA04866' },
  saturn: { src: '/img/planetas/saturno.webp', credit: 'NASA/JPL/Space Science Institute (Cassini)', nasaId: 'PIA06193' },
  uranus: { src: '/img/planetas/urano.webp', credit: 'NASA/JPL (Voyager 2)', nasaId: 'PIA18182' },
  neptune: { src: '/img/planetas/neptuno.webp', credit: 'NASA/JPL (Voyager 2)', nasaId: 'PIA01492' },
};
