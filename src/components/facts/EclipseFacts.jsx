import { useId } from 'react';
import { litPath } from '../sims/MoonPhase';

// Mini animaciones de los descubrimientos de la Misión 3 (lienzo de 240 × 150).
// Siempre: el Sol a la izquierda, la Tierra al centro, la Luna alrededor.
const EX = 132;
const EY = 75;
const ER = 30;

function Scene({ label, children, sunDim = false }) {
  const id = `ef${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 240 150" className="h-full w-full" role="img" aria-label={label}>
      <defs>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="60%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#F59E0B" />
        </radialGradient>
        <linearGradient id={`${id}-rays`} x1="0" x2="1">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="20" y={EY - 45} width="110" height="90" fill={`url(#${id}-rays)`} opacity={sunDim ? 0.4 : 1} />
      <circle cx="-8" cy={EY} r="44" fill={`url(#${id}-sun)`} />
      {children}
    </svg>
  );
}

function Earth({ spin = false, marker = null }) {
  return (
    <g>
      <circle cx={EX} cy={EY} r={ER} fill="#2563EB" />
      <g>
        <ellipse cx={EX - 12} cy={EY - 8} rx="10" ry="7" fill="#22C55E" />
        <ellipse cx={EX + 10} cy={EY + 10} rx="8" ry="6" fill="#16A34A" />
        <ellipse cx={EX + 8} cy={EY - 14} rx="6" ry="4" fill="#22C55E" />
        {marker !== null && <circle cx={EX - ER * 0.85} cy={EY} r="4" fill="#EF4444" stroke="#FFF" strokeWidth="1.5" />}
        {spin && <animateTransform attributeName="transform" type="rotate" from={`0 ${EX} ${EY}`} to={`-360 ${EX} ${EY}`} dur="4s" repeatCount="indefinite" />}
      </g>
      <path d={`M ${EX} ${EY - ER} A ${ER} ${ER} 0 0 1 ${EX} ${EY + ER} Z`} fill="#020617" opacity="0.6" />
    </g>
  );
}

function Moon({ x, y, red = false }) {
  return (
    <g>
      <circle cx={x} cy={y} r="11" fill={red ? '#B91C1C' : '#334155'} />
      {!red && <path d={`M ${x} ${y - 11} A 11 11 0 0 0 ${x} ${y + 11} Z`} fill="#E2E8F0" />}
    </g>
  );
}

// Recuadro: cómo se ve la Luna desde la Tierra
function Inset({ angle, red = false, text }) {
  return (
    <g transform="translate(212 30)">
      <rect x="-23" y="-20" width="46" height="52" rx="9" fill="#0B1020" stroke="#334155" />
      <circle r="14" fill="#1E293B" />
      {red ? <circle r="14" fill="#DC2626" opacity="0.85" /> : angle > 3 && <path d={litPath(angle, 14)} fill="#E2E8F0" />}
      <text y="27" textAnchor="middle" fontSize="9" fontWeight="800" fill="#F1F5F9">
        {text}
      </text>
    </g>
  );
}

function Day() {
  return (
    <Scene label="Panamá mira al Sol: es de día">
      <Earth marker />
      <text x={EX - ER - 14} y={EY - 18} fontSize="16" textAnchor="middle">
        ☀️
        <animate attributeName="opacity" values="0.4;1;0.4" dur="1.8s" repeatCount="indefinite" />
      </text>
      <text x={EX} y="140" textAnchor="middle" fontSize="12" fontWeight="900" fill="#FDE68A">
        lado con luz = día
      </text>
    </Scene>
  );
}

function Night() {
  return (
    <Scene label="La mitad de la Tierra que no mira al Sol está de noche">
      <Earth />
      <circle cx={EX + ER * 0.85} cy={EY} r="4" fill="#EF4444" stroke="#FFF" strokeWidth="1.5" />
      {[
        [EX + 44, EY - 28],
        [EX + 58, EY + 6],
        [EX + 40, EY + 30],
      ].map(([x, y], i) => (
        <text key={x} x={x} y={y} fontSize="11" fill="#FDE68A">
          ✦
          <animate attributeName="opacity" values="0.2;1;0.2" dur="1.6s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
        </text>
      ))}
      <text x={EX} y="140" textAnchor="middle" fontSize="12" fontWeight="900" fill="#BAE6FD">
        lado oscuro = noche
      </text>
    </Scene>
  );
}

function Turn() {
  return (
    <Scene label="La Tierra gira sobre sí misma: una vuelta tarda 24 horas">
      <Earth spin marker />
      <path d={`M ${EX - 40} ${EY + 22} A 42 42 0 0 0 ${EX + 40} ${EY + 22}`} fill="none" stroke="#FBBF24" strokeWidth="2.5" />
      <path d={`M ${EX + 34} ${EY + 30} l 8 -10 l 2 12 z`} fill="#FBBF24" />
      <text x={EX} y="140" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FBBF24">
        1 vuelta = 24 horas
      </text>
    </Scene>
  );
}

function Full() {
  return (
    <Scene label="La Luna del lado opuesto al Sol se ve llena">
      <Earth />
      <Moon x={EX + 52} y={EY} />
      <path d={`M ${EX + 40} ${EY} H ${EX + 14}`} stroke="#F1F5F9" strokeWidth="1.5" strokeDasharray="3 3" />
      <Inset angle={180} text="llena" />
    </Scene>
  );
}

function NewMoon() {
  return (
    <Scene label="La Luna entre el Sol y la Tierra no se ve: luna nueva">
      <Earth />
      <Moon x={EX - 52} y={EY - 26} />
      <Inset angle={0} text="nueva" />
    </Scene>
  );
}

function Solar() {
  return (
    <Scene label="Eclipse solar: la Luna tapa al Sol y su sombra cae en la Tierra" sunDim>
      <Earth />
      <polygon points={`${EX - 56},${EY - 11} ${EX - 56},${EY + 11} ${EX - ER + 1},${EY + 5} ${EX - ER + 1},${EY - 5}`} fill="#020617" opacity="0.6">
        <animate attributeName="opacity" values="0.3;0.7;0.3" dur="2s" repeatCount="indefinite" />
      </polygon>
      <Moon x={EX - 56} y={EY} />
      <circle cx={EX - ER + 4} cy={EY} r="5" fill="#020617" opacity="0.8" />
      <text x={EX - 20} y="140" textAnchor="middle" fontSize="12" fontWeight="900" fill="#FBBF24">
        Sol – Luna – Tierra en línea
      </text>
    </Scene>
  );
}

function Lunar() {
  return (
    <Scene label="Eclipse lunar: la Tierra tapa la luz y la Luna se ve rojiza">
      <rect x={EX} y={EY - ER} width="110" height={ER * 2} fill="#000" opacity="0.3" />
      <Earth />
      <g>
        <Moon x={EX + 60} y={EY} red />
        <animate attributeName="opacity" values="0.6;1;0.6" dur="2.2s" repeatCount="indefinite" />
      </g>
      <Inset angle={180} red text="roja" />
      <text x={EX + 10} y="140" textAnchor="middle" fontSize="12" fontWeight="900" fill="#FCA5A5">
        Sol – Tierra – Luna en línea
      </text>
    </Scene>
  );
}

export const ECLIPSE_FACTS = {
  'ecl-day': Day,
  'ecl-night': Night,
  'ecl-turn': Turn,
  'ecl-full': Full,
  'ecl-new': NewMoon,
  'ecl-solar': Solar,
  'ecl-lunar': Lunar,
};
