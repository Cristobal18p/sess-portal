// Misión 3 · Cuentas del laboratorio Sol, Tierra y Luna.
// Convención (PLAN_DEV §Módulo 4): el Sol está a la izquierda; 0° apunta hacia el Sol
// y los ángulos crecen en sentido antihorario (vista desde arriba del polo norte).

export const norm = (a) => ((a % 360) + 360) % 360;
const rad = (a) => (a * Math.PI) / 180;

// Punto a distancia r del centro (cx, cy) en el ángulo a
export const polar = (cx, cy, r, a) => ({ x: cx - r * Math.cos(rad(a)), y: cy + r * Math.sin(rad(a)) });

// Panamá en el ángulo a: de día si mira al Sol
export const isDay = (a) => Math.cos(rad(a)) >= -1e-9;

// Hora en Panamá: 0° = mediodía, 90° = 6 de la tarde, 180° = medianoche, 270° = 6 de la mañana
export const hourAt = (a) => Math.round((12 + norm(a) / 15) % 24);

export function hourText(a) {
  const h = hourAt(a);
  if (h === 12) return 'mediodía';
  if (h === 0) return 'medianoche';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const part = h < 12 ? (h < 6 ? 'de la madrugada' : 'de la mañana') : h < 19 ? 'de la tarde' : 'de la noche';
  return `${h12 === 1 ? 'la 1' : `las ${h12}`} ${part}`;
}

// Distancia angular más corta entre dos ángulos
export const gap = (a, b) => Math.abs(((norm(a - b) + 180) % 360) - 180);

export const ECLIPSE_GAP = 4; // tan alineados deben estar para que haya eclipse
export const isSolarEclipse = (m) => gap(m, 0) <= ECLIPSE_GAP;
export const isLunarEclipse = (m) => gap(m, 180) <= ECLIPSE_GAP;

// Fase de la Luna vista desde la Tierra según su ángulo m (0° luna nueva, 180° luna llena)
export const PHASES = [
  { id: 'new', name: 'Luna nueva', angle: 0 },
  { id: 'waxing-crescent', name: 'Luna creciente', angle: 45 },
  { id: 'first-quarter', name: 'Cuarto creciente', angle: 90 },
  { id: 'waxing-gibbous', name: 'Casi llena', angle: 135 },
  { id: 'full', name: 'Luna llena', angle: 180 },
  { id: 'waning-gibbous', name: 'Casi llena', angle: 225 },
  { id: 'last-quarter', name: 'Cuarto menguante', angle: 270 },
  { id: 'waning-crescent', name: 'Luna menguante', angle: 315 },
];
export const PHASE_BY_ID = Object.fromEntries(PHASES.map((p) => [p.id, p]));
export const phaseAt = (m) => PHASES[Math.round(norm(m) / 45) % 8];

// Las 4 fases principales (retos 2 y 3)
export const MAIN_PHASES = ['new', 'first-quarter', 'full', 'last-quarter'].map((id) => PHASE_BY_ID[id]);
