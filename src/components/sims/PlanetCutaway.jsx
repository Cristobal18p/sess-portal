import { useId } from 'react';

// Misión 2 · Un planeta abierto por la mitad: a la izquierda su superficie, a la derecha sus capas.
// La "tapa" se abre con una animación corta cada vez que se muestra un planeta nuevo.
const CX = 70;
const CY = 72;
const R = 58;

const LAYERS = {
  rocky: (p) => [
    { r: 1, fill: p.colors[1], label: 'corteza', at: 0.97 },
    { r: 0.88, fill: '#EA580C', label: 'manto', at: 0.7 },
    { r: 0.46, fill: '#9CA3AF', label: 'núcleo de metal', at: 0.2, shine: true },
  ],
  giant: (p) => [
    { r: 1, fill: p.colors[0], label: 'nubes', at: 0.94 },
    { r: 0.84, fill: p.id === 'uranus' || p.id === 'neptune' ? '#7DD3FC' : '#FDE68A', label: 'gas y hielo', at: 0.6, soft: true },
    { r: 0.17, fill: '#78716C', label: 'núcleo pequeño', at: 0.08 },
  ],
};

export default function PlanetCutaway({ planet }) {
  const id = `cut${useId().replace(/:/g, '')}`;
  const layers = LAYERS[planet.type](planet);
  const labelY = [32, 72, 112];

  return (
    <svg viewBox="0 0 240 150" className="h-full w-full" role="img" aria-label={`${planet.name} por dentro: ${layers.map((l) => l.label).join(', ')}`}>
      <defs>
        <radialGradient id={`${id}-surf`} cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor={planet.colors[0]} />
          <stop offset="100%" stopColor={planet.colors[1]} />
        </radialGradient>
        <radialGradient id={`${id}-metal`} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#F3F4F6" />
          <stop offset="100%" stopColor="#6B7280" />
        </radialGradient>
        <clipPath id={`${id}-left`}>
          <rect x={CX - R - 2} y={CY - R - 2} width={R + 2} height={R * 2 + 4} />
        </clipPath>
        <clipPath id={`${id}-right`}>
          <rect x={CX} y={CY - R - 2} width={R + 2} height={R * 2 + 4} />
        </clipPath>
      </defs>

      {/* Mitad izquierda: la superficie */}
      <g clipPath={`url(#${id}-left)`}>
        <circle cx={CX} cy={CY} r={R} fill={`url(#${id}-surf)`} />
        {planet.type === 'giant' &&
          [-0.45, -0.1, 0.3, 0.6].map((k) => (
            <ellipse key={k} cx={CX} cy={CY + R * k} rx={R} ry={R * 0.07} fill={planet.colors[1]} opacity="0.35" />
          ))}
        {planet.land && (
          <>
            <ellipse cx={CX - R * 0.45} cy={CY - R * 0.3} rx={R * 0.3} ry={R * 0.2} fill={planet.land} />
            <ellipse cx={CX - R * 0.3} cy={CY + R * 0.35} rx={R * 0.22} ry={R * 0.16} fill={planet.land} />
          </>
        )}
        {planet.type === 'rocky' &&
          !planet.land &&
          [
            [-0.5, -0.3, 0.12],
            [-0.25, 0.35, 0.09],
            [-0.7, 0.2, 0.07],
          ].map(([dx, dy, rr]) => (
            <circle key={`${dx}${dy}`} cx={CX + R * dx} cy={CY + R * dy} r={R * rr} fill="#000" opacity="0.15" />
          ))}
      </g>

      {/* Mitad derecha: las capas */}
      <g clipPath={`url(#${id}-right)`}>
        {layers.map((l) => (
          <circle
            key={l.label}
            cx={CX}
            cy={CY}
            r={R * l.r}
            fill={l.shine ? `url(#${id}-metal)` : l.fill}
            opacity={l.soft ? 0.85 : 1}
          />
        ))}
        {planet.type === 'giant' &&
          [0.35, 0.55, 0.72].map((k) => (
            <circle key={k} cx={CX} cy={CY} r={R * k} fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeDasharray="3 5" />
          ))}
        {/* Tapa que se abre */}
        <g className="cutaway-lid" style={{ transformBox: 'fill-box' }}>
          <circle cx={CX} cy={CY} r={R + 1} fill={`url(#${id}-surf)`} />
        </g>
      </g>
      <line x1={CX} y1={CY - R} x2={CX} y2={CY + R} stroke="#0F172A" strokeWidth="1.5" opacity="0.5" />

      {/* Nombres de las capas */}
      {layers.map((l, i) => {
        const px = CX + R * l.at * 0.75;
        const py = CY - R * l.at * 0.55;
        return (
          <g key={l.label} className="cutaway-label" style={{ animationDelay: `${0.5 + i * 0.15}s` }}>
            <line x1={px} y1={py} x2={137} y2={labelY[i] - 4} stroke="#CBD5E1" strokeWidth="1" />
            <circle cx={px} cy={py} r="2" fill="#F1F5F9" />
            <text x={140} y={labelY[i]} fontSize="12" fontWeight="800" fill="#F1F5F9">
              {l.label}
            </text>
          </g>
        );
      })}
      <text x={CX} y={146} textAnchor="middle" fontSize="12" fontWeight="800" fill="#FBBF24">
        {planet.name}
      </text>
    </svg>
  );
}
