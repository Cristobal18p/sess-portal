import { useId } from 'react';
import { PLANETS, SUN } from '../../data/planetsData';
import { BodyGlyph, BodyGradients } from './BodyGlyph';

// Misión 2 · Los 8 planetas en fila desde el Sol, con el cinturón de asteroides entre Marte y Júpiter.
// Tamaños y distancias NO están a escala; sí se respeta el orden y que los gigantes son mucho más grandes.

export const ROW_VIEW = { w: 1000, h: 300 };
export const ROW_Y = 160;
export const ROW_POS = {
  mercury: { x: 146, r: 12 },
  venus: { x: 218, r: 18 },
  earth: { x: 290, r: 19 },
  mars: { x: 360, r: 15 },
  jupiter: { x: 560, r: 52 },
  saturn: { x: 698, r: 34 },
  uranus: { x: 818, r: 27 },
  neptune: { x: 922, r: 26 },
};
export const BELT = { x1: 404, x2: 492, cx: 448 };

// Rocas del cinturón: siempre las mismas (generador simple con semilla)
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
const rand = seeded(7);
export const BELT_ROCKS = Array.from({ length: 70 }, () => ({
  x: BELT.x1 + 6 + rand() * (BELT.x2 - BELT.x1 - 12),
  y: 40 + rand() * 230,
  r: 1.6 + rand() * 3.4,
  c: ['#94A3B8', '#78716C', '#A8A29E', '#64748B'][Math.floor(rand() * 4)],
}));

function keyActivate(fn) {
  return (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn();
    }
  };
}

/**
 * - onSelect(id): hace tocables los planetas y el cinturón ('belt')
 * - pulse / highlight / dimmed: conjuntos de ids (incluye 'belt')
 * - badges: { [planetId]: texto corto sobre el planeta } (por ejemplo 🪨 o 🌪️)
 * - pointer: id al que Astro señala
 * - children: capas extra dentro del mismo dibujo (por ejemplo, una nave)
 */
export default function PlanetRow({
  onSelect,
  pulse = new Set(),
  highlight = new Set(),
  dimmed = new Set(),
  badges = {},
  pointer = null,
  labels = true,
  fill = false,
  ariaLabel = 'Los planetas en fila desde el Sol',
  children,
}) {
  const prefix = `row${useId().replace(/:/g, '')}`;
  const clickable = Boolean(onSelect);
  const beltOn = pulse.has('belt');

  return (
    <svg
      viewBox={`0 0 ${ROW_VIEW.w} ${ROW_VIEW.h}`}
      className={`mx-auto w-full min-w-[680px] select-none sm:min-w-0 ${fill ? 'h-full' : 'h-auto'}`}
      role="group"
      aria-label={ariaLabel}
    >
      <BodyGradients prefix={prefix} />
      <BodyGlyph body={SUN} x={-30} y={ROW_Y} r={98} prefix={prefix} />

      {/* Cinturón de asteroides */}
      <g
        role={clickable ? 'button' : undefined}
        tabIndex={clickable ? 0 : undefined}
        aria-label={clickable ? 'Cinturón de asteroides' : undefined}
        data-body="belt"
        onClick={clickable ? () => onSelect('belt') : undefined}
        onKeyDown={clickable ? keyActivate(() => onSelect('belt')) : undefined}
        className={clickable ? 'cursor-pointer outline-none [&:focus-visible>rect.focus]:opacity-100' : undefined}
        opacity={dimmed.has('belt') ? 0.35 : 1}
      >
        <rect x={BELT.x1} y={26} width={BELT.x2 - BELT.x1} height={258} rx={20} fill="transparent" />
        <rect className="focus" x={BELT.x1} y={26} width={BELT.x2 - BELT.x1} height={258} rx={20} fill="none" stroke="#38BDF8" strokeWidth="3" opacity="0" />
        {beltOn && (
          <rect x={BELT.x1} y={26} width={BELT.x2 - BELT.x1} height={258} rx={20} fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="6 6" className="svg-pulse" />
        )}
        {highlight.has('belt') && (
          <rect x={BELT.x1} y={26} width={BELT.x2 - BELT.x1} height={258} rx={20} fill="#38BDF81A" stroke="#38BDF8" strokeWidth="4" />
        )}
        {BELT_ROCKS.map((k, i) => (
          <circle key={i} cx={k.x} cy={k.y} r={k.r} fill={k.c} />
        ))}
        {pointer === 'belt' && (
          <text x={BELT.cx} y={22} textAnchor="middle" fontSize="34" className="svg-bounce">
            👇
          </text>
        )}
      </g>

      {PLANETS.map((p) => {
        const { x, r } = ROW_POS[p.id];
        const hit = p.rings ? r * 1.6 : r + 14;
        const act = () => onSelect(p.id);
        return (
          <g
            key={p.id}
            role={clickable ? 'button' : undefined}
            tabIndex={clickable ? 0 : undefined}
            aria-label={clickable ? p.name : undefined}
            data-body={p.id}
            onClick={clickable ? act : undefined}
            onKeyDown={clickable ? keyActivate(act) : undefined}
            opacity={dimmed.has(p.id) ? 0.35 : 1}
            className={clickable ? 'cursor-pointer outline-none [&:focus-visible>circle.focus]:opacity-100' : undefined}
          >
            <circle cx={x} cy={ROW_Y} r={hit} fill="transparent" />
            <circle className="focus" cx={x} cy={ROW_Y} r={hit} fill="none" stroke="#38BDF8" strokeWidth="3" opacity="0" />
            {pulse.has(p.id) && (
              <circle cx={x} cy={ROW_Y} r={r + 10} fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="5 5" className="svg-pulse" />
            )}
            {highlight.has(p.id) && <circle cx={x} cy={ROW_Y} r={r + 9} fill="none" stroke="#38BDF8" strokeWidth="4" />}
            <BodyGlyph body={p} x={x} y={ROW_Y} r={r} prefix={prefix} />
            {labels && (
              <text
                x={x}
                y={ROW_Y + r + (p.tilted ? 34 : 26)}
                textAnchor="middle"
                fontSize="16"
                fontWeight="800"
                fill="#F1F5F9"
                paintOrder="stroke"
                stroke="#0F172A"
                strokeWidth="5"
              >
                {p.name}
              </text>
            )}
            {badges[p.id] && (
              <text x={x} y={ROW_Y - r - (p.tilted ? 26 : 14)} textAnchor="middle" fontSize="24">
                {badges[p.id]}
              </text>
            )}
            {pointer === p.id && (
              <text x={x} y={ROW_Y - r - (p.tilted ? 50 : 40)} textAnchor="middle" fontSize="34" className="svg-bounce">
                👇
              </text>
            )}
          </g>
        );
      })}
      {children}
    </svg>
  );
}

export const rowX = (id) => (id === 'belt' ? BELT.cx : ROW_POS[id].x);
