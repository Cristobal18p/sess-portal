import { useEffect, useId, useState } from 'react';
import { prefersReducedMotion } from '../sims/SolarSystem';

// Mini animaciones que muestran el dato de cada descubrimiento de la Misión 1.
// Todas usan el mismo lienzo (240 × 150) para que las tarjetas tengan el mismo tamaño.

function Frame({ label, children }) {
  return (
    <svg viewBox="0 0 240 150" className="h-full w-full" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

function Label({ x, y, children, color = '#CBD5E1', anchor = 'middle', size = 12 }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight="800" fill={color}>
      {children}
    </text>
  );
}

const useUid = () => `f${useId().replace(/:/g, '')}`;

// ☀️ El Sol da luz y calor a todos los planetas
function SunLight() {
  const id = useUid();
  const planets = [
    { x: 150, y: 38, r: 6, c: '#A8A29E' },
    { x: 186, y: 78, r: 9, c: '#3B82F6' },
    { x: 222, y: 116, r: 7, c: '#DC2626' },
  ];
  return (
    <Frame label="El Sol envía luz y calor a los planetas">
      <defs>
        <radialGradient id={`${id}s`} cx="40%" cy="40%">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#F59E0B" />
        </radialGradient>
      </defs>
      <circle cx="44" cy="75" r="44" fill="#F59E0B" opacity="0.2">
        <animate attributeName="r" values="40;50;40" dur="2.5s" repeatCount="indefinite" />
      </circle>
      <g>
        {Array.from({ length: 10 }, (_, i) => (
          <line key={i} x1="44" y1="30" x2="44" y2="20" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" transform={`rotate(${i * 36} 44 75)`} />
        ))}
        <animateTransform attributeName="transform" type="rotate" from="0 44 75" to="360 44 75" dur="14s" repeatCount="indefinite" />
      </g>
      <circle cx="44" cy="75" r="32" fill={`url(#${id}s)`} />
      {planets.map((p) => (
        <g key={p.x}>
          <line x1="80" y1="75" x2={p.x} y2={p.y} stroke="#FDE68A" strokeWidth="2.5" strokeDasharray="5 9" opacity="0.9">
            <animate attributeName="stroke-dashoffset" from="28" to="0" dur="0.9s" repeatCount="indefinite" />
          </line>
          <circle cx={p.x} cy={p.y} r={p.r + 5} fill="#FDE68A" opacity="0.25">
            <animate attributeName="opacity" values="0.1;0.45;0.1" dur="1.8s" repeatCount="indefinite" />
          </circle>
          <circle cx={p.x} cy={p.y} r={p.r} fill={p.c} />
        </g>
      ))}
      <Label x="120" y="145">luz y calor ☀️</Label>
    </Frame>
  );
}

// 🪨 Mercurio: de día quema y de noche se congela
function MercuryDayNight() {
  const id = useUid();
  return (
    <Frame label="Mercurio: lado de día muy caliente y lado de noche helado">
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx="130" cy="68" r="44" />
        </clipPath>
      </defs>
      <circle cx="-6" cy="68" r="34" fill="#FBBF24" />
      <circle cx="-6" cy="68" r="44" fill="#FBBF24" opacity="0.2" />
      <g clipPath={`url(#${id}c)`}>
        <rect x="86" y="20" width="44" height="100" fill="#F97316" />
        <rect x="130" y="20" width="44" height="100" fill="#1E3A8A" />
        <rect x="86" y="20" width="44" height="100" fill="#FDE68A" opacity="0.4">
          <animate attributeName="opacity" values="0.1;0.55;0.1" dur="1.6s" repeatCount="indefinite" />
        </rect>
        <circle cx="112" cy="50" r="6" fill="#78716C" opacity="0.5" />
        <circle cx="150" cy="88" r="8" fill="#0F172A" opacity="0.4" />
      </g>
      <text x="108" y="76" textAnchor="middle" fontSize="22">🔥</text>
      <text x="152" y="76" textAnchor="middle" fontSize="22">❄️</text>
      <Label x="62" y="134" color="#FB923C" size="11">Día: 430 °C</Label>
      <Label x="200" y="134" color="#7DD3FC" size="11">Noche: −180 °C</Label>
    </Frame>
  );
}

// 🔥 Venus: sus nubes atrapan el calor; es más caliente que Mercurio
function VenusHeat() {
  const id = useUid();
  const bars = [
    { x: 168, h: 77, label: 'Mercurio', temp: '430 °C', c: '#FB923C' },
    { x: 208, h: 84, label: 'Venus', temp: '465 °C', c: '#EF4444' },
  ];
  return (
    <Frame label="Venus es más caliente que Mercurio porque sus nubes atrapan el calor">
      <defs>
        <radialGradient id={`${id}v`} cx="40%" cy="40%">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>
      </defs>
      <circle cx="66" cy="72" r="46" fill="#EF4444" opacity="0.18">
        <animate attributeName="opacity" values="0.1;0.4;0.1" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx="66" cy="72" r="40" fill={`url(#${id}v)`} />
      <g opacity="0.6">
        <path d="M34 60 Q66 44 98 60" stroke="#FFFBEB" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M30 80 Q66 64 102 80" stroke="#FFFBEB" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M40 98 Q66 86 92 98" stroke="#FFFBEB" strokeWidth="4" fill="none" strokeLinecap="round" />
        <animateTransform attributeName="transform" type="translate" values="-4 0;4 0;-4 0" dur="4s" repeatCount="indefinite" />
      </g>
      {bars.map((b) => (
        <g key={b.x}>
          <rect x={b.x - 7} y="22" width="14" height="96" rx="7" fill="#1E293B" stroke="#475569" />
          <rect x={b.x - 5} width="10" rx="5" fill={b.c}>
            <animate attributeName="height" values={`0;${b.h};${b.h}`} keyTimes="0;0.45;1" dur="4s" repeatCount="indefinite" />
            <animate attributeName="y" values={`118;${118 - b.h};${118 - b.h}`} keyTimes="0;0.45;1" dur="4s" repeatCount="indefinite" />
          </rect>
          <circle cx={b.x} cy="122" r="9" fill={b.c} />
          <Label x={b.x} y="16" size="10" color={b.c}>{b.temp}</Label>
          <Label x={b.x} y="145" size="10">{b.label}</Label>
        </g>
      ))}
    </Frame>
  );
}

// 🌍 La Tierra: agua líquida y vida
function EarthLife() {
  return (
    <Frame label="La Tierra tiene agua líquida y vida">
      <circle cx="80" cy="72" r="50" fill="#2563EB" />
      <ellipse cx="62" cy="55" rx="20" ry="14" fill="#22C55E" />
      <ellipse cx="98" cy="88" rx="16" ry="12" fill="#22C55E" />
      <ellipse cx="90" cy="44" rx="9" ry="5" fill="#22C55E" />
      {[
        [55, 92, 0],
        [105, 60, 0.7],
        [70, 110, 1.4],
      ].map(([x, y, d]) => (
        <ellipse key={x} cx={x} cy={y} rx="6" ry="2" fill="#E0F2FE" opacity="0">
          <animate attributeName="opacity" values="0;0.9;0" dur="2.1s" begin={`${d}s`} repeatCount="indefinite" />
        </ellipse>
      ))}
      <rect x="152" y="118" width="76" height="12" rx="6" fill="#92400E" />
      <text x="190" y="30" textAnchor="middle" fontSize="16">
        💧
        <animate attributeName="y" values="20;100;100" keyTimes="0;0.5;1" dur="3s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.5;0.55" dur="3s" repeatCount="indefinite" />
      </text>
      <path d="M190 118 L190 78" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" strokeDasharray="40" strokeDashoffset="40">
        <animate attributeName="stroke-dashoffset" values="40;40;0;0" keyTimes="0;0.5;0.8;1" dur="3s" repeatCount="indefinite" />
      </path>
      <g opacity="0">
        <ellipse cx="180" cy="86" rx="10" ry="5" fill="#22C55E" transform="rotate(-30 180 86)" />
        <ellipse cx="200" cy="80" rx="10" ry="5" fill="#22C55E" transform="rotate(30 200 80)" />
        <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.75;0.85;1" dur="3s" repeatCount="indefinite" />
      </g>
      <Label x="80" y="140">agua 💧</Label>
      <Label x="190" y="145">vida 🌱</Label>
    </Frame>
  );
}

// 🔴 Marte: polvo de hierro oxidado, como un clavo viejo
function MarsRust() {
  const id = useUid();
  const rust = '#B45309';
  return (
    <Frame label="El suelo de Marte es rojo por el hierro oxidado, como un clavo viejo">
      <defs>
        <radialGradient id={`${id}m`} cx="40%" cy="40%">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#991B1B" />
        </radialGradient>
      </defs>
      <g>
        <rect x="14" y="52" width="10" height="36" rx="2" fill="#9CA3AF">
          <animate attributeName="fill" values={`#9CA3AF;${rust};${rust};#9CA3AF`} keyTimes="0;0.45;0.85;1" dur="5s" repeatCount="indefinite" />
        </rect>
        <path d="M24 64 L96 64 L108 70 L96 76 L24 76 Z" fill="#9CA3AF">
          <animate attributeName="fill" values={`#9CA3AF;${rust};${rust};#9CA3AF`} keyTimes="0;0.45;0.85;1" dur="5s" repeatCount="indefinite" />
        </path>
      </g>
      <Label x="60" y="108">clavo de hierro</Label>
      <Label x="60" y="124" color="#FB923C" size="11">+ tiempo = óxido</Label>
      <text x="130" y="78" textAnchor="middle" fontSize="24" fill="#CBD5E1">→</text>
      <circle cx="192" cy="70" r="38" fill={`url(#${id}m)`} />
      <circle cx="180" cy="58" r="6" fill="#7F1D1D" opacity="0.5" />
      <circle cx="205" cy="84" r="8" fill="#7F1D1D" opacity="0.4" />
      <ellipse cx="192" cy="36" rx="12" ry="4" fill="#F8FAFC" opacity="0.8" />
      <Label x="192" y="128">Marte</Label>
    </Frame>
  );
}

// 🟠 Júpiter: dentro cabrían más de 1.000 Tierras
function JupiterEarths() {
  const id = useUid();
  const cx = 92;
  const cy = 75;
  const r = 64;
  const dots = [];
  for (let y = cy - r + 6; y <= cy + r - 6; y += 9) {
    for (let x = cx - r + 6; x <= cx + r - 6; x += 9) {
      if ((x - cx) ** 2 + (y - cy) ** 2 <= (r - 6) ** 2) dots.push([x, y]);
    }
  }
  const total = dots.length;
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? total : 0));

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const timer = window.setInterval(() => {
      setShown((s) => (s >= total + 30 ? 0 : s + 2)); // se llena, espera un momento y empieza otra vez
    }, 50);
    return () => window.clearInterval(timer);
  }, [total]);

  const visible = Math.min(shown, total);
  const count = Math.round((visible / total) * 1000);
  const full = visible === total;

  return (
    <Frame label="Dentro de Júpiter cabrían más de mil Tierras">
      <defs>
        <radialGradient id={`${id}j`} cx="40%" cy="40%">
          <stop offset="0%" stopColor="#FCD9B6" />
          <stop offset="100%" stopColor="#C2410C" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}j)`} opacity="0.85" />
      <ellipse cx={cx} cy={cy - 22} rx={r - 4} ry="6" fill="#9A3412" opacity="0.35" />
      <ellipse cx={cx} cy={cy + 16} rx={r - 2} ry="7" fill="#9A3412" opacity="0.3" />
      {dots.slice(0, visible).map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" fill="#3B82F6" stroke="#BFDBFE" strokeWidth="0.8" />
      ))}
      <circle cx="198" cy="40" r="3.2" fill="#3B82F6" stroke="#BFDBFE" strokeWidth="0.8" />
      <Label x="198" y="58" size="11">= 1 Tierra</Label>
      <text x="198" y="96" textAnchor="middle" fontSize={full ? 15 : 22} fontWeight="900" fill="#FBBF24">
        {full ? '¡más de' : count}
      </text>
      <Label x="198" y="114" size={full ? 15 : 11} color={full ? '#FBBF24' : '#CBD5E1'}>
        {full ? '1.000!' : 'Tierras'}
      </Label>
    </Frame>
  );
}

// 🪐 Saturno: sus anillos son pedazos de hielo y roca
function SaturnRings() {
  const id = useUid();
  // Pedacitos de hielo (claros) y roca (grises) repartidos en una franja que se repite cada 120 px
  const colors = ['#F8FAFC', '#94A3B8', '#E0F2FE', '#78716C'];
  const chunks = Array.from({ length: 22 }, (_, i) => [
    (i * 37) % 120,
    ((i * 23) % 56) - 28,
    4 + ((i * 7) % 6),
    colors[i % colors.length],
  ]);
  return (
    <Frame label="Los anillos de Saturno están hechos de pedazos de hielo y roca">
      <defs>
        <radialGradient id={`${id}s`} cx="40%" cy="40%">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#CA8A04" />
        </radialGradient>
        <clipPath id={`${id}lens`}>
          <circle cx="182" cy="66" r="40" />
        </clipPath>
      </defs>
      <ellipse cx="72" cy="78" rx="64" ry="17" fill="none" stroke="#E7D7A8" strokeWidth="8" opacity="0.8" />
      <circle cx="72" cy="78" r="30" fill={`url(#${id}s)`} />
      <path d="M8 78 A64 17 0 0 0 136 78" fill="none" stroke="#E7D7A8" strokeWidth="8" />
      <line x1="128" y1="84" x2="146" y2="78" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="182" cy="66" r="40" fill="#0B1222" />
      <g clipPath={`url(#${id}lens)`}>
        <g>
          {[0, 120].map((offset) =>
            chunks.map(([x, y, s, c]) => (
              <rect key={`${offset}-${x}-${y}`} x={130 + x + offset} y={62 + y} width={s * 1.6} height={s} rx={s / 2.5} fill={c} transform={`rotate(${x} ${130 + x + offset} ${62 + y})`} />
            )),
          )}
          <animateTransform attributeName="transform" type="translate" from="0 0" to="-120 0" dur="6s" repeatCount="indefinite" />
        </g>
      </g>
      <circle cx="182" cy="66" r="40" fill="none" stroke="#E2E8F0" strokeWidth="4" />
      <line x1="210" y1="94" x2="230" y2="116" stroke="#E2E8F0" strokeWidth="7" strokeLinecap="round" />
      <Label x="166" y="138" color="#E0F2FE" size="11">hielo</Label>
      <Label x="206" y="138" color="#94A3B8" size="11">roca</Label>
    </Frame>
  );
}

// 🔄 Urano: rueda acostado mientras viaja alrededor del Sol
function UranusRoll() {
  const id = useUid();
  return (
    <Frame label="Urano gira acostado, como una pelota que rueda">
      <defs>
        <radialGradient id={`${id}u`} cx="40%" cy="40%">
          <stop offset="0%" stopColor="#CFFAFE" />
          <stop offset="100%" stopColor="#22D3EE" />
        </radialGradient>
      </defs>
      <path d="M10 120 Q120 104 230 120" fill="none" stroke="#475569" strokeWidth="2" strokeDasharray="4 6" />
      <g>
        <g>
          <circle r="24" fill={`url(#${id}u)`} />
          <line x1="-24" y1="0" x2="24" y2="0" stroke="#0E7490" strokeWidth="3" opacity="0.6" />
          <ellipse rx="7" ry="38" fill="none" stroke="#A5F3FC" strokeWidth="2.5" opacity="0.85" />
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="2.4s" repeatCount="indefinite" />
        </g>
        <line x1="-40" y1="0" x2="40" y2="0" stroke="#F8FAFC" strokeWidth="1.5" strokeDasharray="3 3" />
        <animateTransform attributeName="transform" type="translate" values="40 86;200 86;40 86" dur="9s" repeatCount="indefinite" />
      </g>
      <Label x="120" y="20">Rueda de lado, ¡acostado! 🔄</Label>
      <Label x="120" y="145" size="10">línea punteada: su eje</Label>
    </Frame>
  );
}

// 💨 Neptuno: azul, helado y con los vientos más fuertes
function NeptuneWinds() {
  const id = useUid();
  const streaks = [
    [40, 0.9, 0],
    [60, 0.7, 0.3],
    [78, 1.1, 0.15],
    [96, 0.8, 0.5],
    [112, 1, 0.25],
  ];
  return (
    <Frame label="Neptuno tiene los vientos más fuertes del Sistema Solar">
      <defs>
        <radialGradient id={`${id}n`} cx="40%" cy="40%">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#1E40AF" />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <circle cx="150" cy="78" r="50" />
        </clipPath>
      </defs>
      <circle cx="150" cy="78" r="50" fill={`url(#${id}n)`} />
      <g clipPath={`url(#${id}c)`}>
        <ellipse cy="70" rx="12" ry="7" fill="#1E3A8A">
          <animate attributeName="cx" from="210" to="90" dur="5s" repeatCount="indefinite" />
        </ellipse>
      </g>
      {streaks.map(([y, dur, delay]) => (
        <line key={y} x1="-60" x2="-20" y1={y} y2={y} stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round" opacity="0.8">
          <animate attributeName="x1" values="-60;240" dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" />
          <animate attributeName="x2" values="-20;280" dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" />
        </line>
      ))}
      <text x="30" y="40" fontSize="26">💨</text>
      <Label x="10" y="140" anchor="start" size="11">vientos de más de 2.000 km/h</Label>
    </Frame>
  );
}

export const ORBITAL_FACTS = {
  'orb-sun': SunLight,
  'orb-mercury': MercuryDayNight,
  'orb-venus': VenusHeat,
  'orb-earth': EarthLife,
  'orb-mars': MarsRust,
  'orb-jupiter': JupiterEarths,
  'orb-saturn': SaturnRings,
  'orb-uranus': UranusRoll,
  'orb-neptune': NeptuneWinds,
};
