import { useId, useRef } from 'react';
import { isLunarEclipse, isSolarEclipse, gap, norm, polar } from './lunar';

// Misión 3 · Laboratorio visto desde arriba: el Sol a la izquierda, la Tierra en el centro y la Luna en su órbita.
// Tamaños y distancias NO están a escala.
export const LAB = { w: 1000, h: 440, cx: 560, cy: 220, earthR: 78, orbitR: 175, moonR: 24 };
const SUN = { x: -60, r: 170 };
const SNAP = 6; // si la Luna queda muy cerca de la línea, se acomoda justo en ella

/**
 * - earthAngle: dónde está Panamá (0° mirando al Sol = mediodía)
 * - moonAngle: dónde está la Luna (0° entre el Sol y la Tierra)
 * - showMoon: dibujar la Luna
 * - onMoonMove(angle): hace la Luna arrastrable (y la órbita tocable)
 * - target: ángulo donde debe quedar Panamá (pista)
 * - pointer: 'moon' para que Astro señale la Luna
 * - pulseMoon: la Luna brilla (aún hay algo por descubrir con ella)
 * - eclipses: false para no dibujar eclipses aunque la Luna quede en línea (retos de fases)
 */
export default function EarthMoonLab({
  earthAngle,
  moonAngle = 90,
  showMoon = true,
  onMoonMove,
  target = null,
  pointer = null,
  pulseMoon = false,
  eclipses = true,
  fill = false,
  ariaLabel = 'Laboratorio con el Sol, la Tierra y la Luna',
}) {
  const id = `lab${useId().replace(/:/g, '')}`;
  const svgRef = useRef(null);
  const dragging = useRef(false);
  const { cx, cy, earthR: R, orbitR, moonR } = LAB;

  const solar = eclipses && showMoon && isSolarEclipse(moonAngle);
  const lunar = eclipses && showMoon && isLunarEclipse(moonAngle);
  const moon = polar(cx, cy, orbitR, moonAngle);
  const panama = polar(cx, cy, R * 0.9, earthAngle);
  const panamaLabel = polar(cx, cy, R + 30, earthAngle);
  const movable = Boolean(onMoonMove);
  const goal = target === null ? null : polar(cx, cy, R * 0.9, target);
  const goalTip = target === null ? null : polar(cx, cy, R + 34, target);

  const angleFromPointer = (e) => {
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    let a = norm((Math.atan2(p.y - cy, -(p.x - cx)) * 180) / Math.PI);
    if (gap(a, 0) <= SNAP) a = 0;
    else if (gap(a, 180) <= SNAP) a = 180;
    return Math.round(a);
  };

  const onDown = (e) => {
    if (!movable) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    onMoonMove(angleFromPointer(e));
  };
  const onMove = (e) => {
    if (dragging.current) onMoonMove(angleFromPointer(e));
  };
  const onUp = () => {
    dragging.current = false;
  };
  const onKey = (e) => {
    if (!movable) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      onMoonMove(norm(moonAngle + 15));
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      onMoonMove(norm(moonAngle - 15));
    }
  };

  // Media Luna iluminada: la mitad que mira al Sol (izquierda)
  const moonLit = `M ${moon.x} ${moon.y - moonR} A ${moonR} ${moonR} 0 0 0 ${moon.x} ${moon.y + moonR} Z`;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${LAB.w} ${LAB.h}`}
      className={`mx-auto w-full select-none ${fill ? 'h-full' : 'h-auto'}`}
      role="group"
      aria-label={ariaLabel}
      style={{ touchAction: movable ? 'none' : undefined }}
    >
      <defs>
        <radialGradient id={`${id}-sun`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="55%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#F59E0B" />
        </radialGradient>
        <linearGradient id={`${id}-rays`} x1="0" x2="1">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0.04" />
        </linearGradient>
        <radialGradient id={`${id}-ocean`} cx="35%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </radialGradient>
        <linearGradient id={`${id}-shadow`} x1="0" x2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-earth`}>
          <circle cx={cx} cy={cy} r={R} />
        </clipPath>
      </defs>

      {/* Luz del Sol hacia la derecha */}
      <rect x={SUN.x + SUN.r - 10} y={cy - R - 60} width={cx - SUN.x - SUN.r + 10} height={(R + 60) * 2} fill={`url(#${id}-rays)`} />
      <circle cx={SUN.x} cy={cy} r={SUN.r + 26} fill="#F59E0B" opacity="0.15" />
      <circle cx={SUN.x} cy={cy} r={SUN.r} fill={`url(#${id}-sun)`} />
      <text x={40} y={cy + SUN.r + 40} textAnchor="middle" fontSize="20" fontWeight="800" fill="#FDE68A">
        Sol
      </text>

      {/* Sombra de la Tierra hacia la derecha (donde la Luna se oscurece en el eclipse lunar) */}
      <rect x={cx} y={cy - R} width={LAB.w - cx} height={R * 2} fill={`url(#${id}-shadow)`} />

      {/* Órbita de la Luna (tocable para moverla) */}
      {showMoon && (
        <circle
          cx={cx}
          cy={cy}
          r={orbitR}
          fill="none"
          stroke="#94A3B8"
          strokeWidth="2"
          strokeDasharray="4 8"
          opacity="0.6"
        />
      )}
      {showMoon && movable && (
        <circle
          cx={cx}
          cy={cy}
          r={orbitR}
          fill="none"
          stroke="transparent"
          strokeWidth="44"
          className="cursor-pointer"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        />
      )}

      {/* Tierra: océano, continentes que giran y la mitad de noche fija (la que no mira al Sol) */}
      <g clipPath={`url(#${id}-earth)`}>
        <circle cx={cx} cy={cy} r={R} fill={`url(#${id}-ocean)`} />
        <g transform={`rotate(${-earthAngle} ${cx} ${cy})`}>
          <path
            d={`M ${cx - R * 0.98} ${cy - R * 0.35} q ${R * 0.2} ${-R * 0.45} ${R * 0.6} ${-R * 0.5} q ${R * 0.25} ${R * 0.2} ${R * 0.05} ${R * 0.45} q ${-R * 0.2} ${R * 0.15} ${-R * 0.35} ${R * 0.35} z`}
            fill="#22C55E"
          />
          <path
            d={`M ${cx - R * 0.9} ${cy + R * 0.12} q ${R * 0.35} ${R * 0.05} ${R * 0.45} ${R * 0.35} q ${-R * 0.05} ${R * 0.35} ${-R * 0.3} ${R * 0.4} q ${-R * 0.2} ${-R * 0.3} ${-R * 0.15} ${-R * 0.75} z`}
            fill="#16A34A"
          />
          <ellipse cx={cx + R * 0.45} cy={cy - R * 0.25} rx={R * 0.3} ry={R * 0.22} fill="#22C55E" />
          <ellipse cx={cx + R * 0.35} cy={cy + R * 0.45} rx={R * 0.22} ry={R * 0.16} fill="#16A34A" />
          <circle cx={cx} cy={cy} r={R * 0.16} fill="#F8FAFC" opacity="0.85" />
        </g>
        <rect x={cx} y={cy - R} width={R} height={R * 2} fill="#020617" opacity="0.62" />
        {solar && <circle cx={cx - R + 4} cy={cy} r="14" fill="#020617" opacity="0.75" />}
      </g>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#93C5FD" strokeWidth="2" opacity="0.6" />
      <text x={cx} y={cy + R + (showMoon ? 26 : 34)} textAnchor="middle" fontSize="18" fontWeight="800" fill="#F1F5F9" paintOrder="stroke" stroke="#0F172A" strokeWidth="5">
        Tierra
      </text>

      {/* Meta (pista): dónde debe quedar Panamá */}
      {goal && (
        <g>
          <circle cx={goal.x} cy={goal.y} r="13" fill="none" stroke="#FBBF24" strokeWidth="3" strokeDasharray="4 3" className="svg-pulse" />
          <text x={goalTip.x} y={goalTip.y - 22} textAnchor="middle" fontSize="30" className="svg-bounce">
            👇
          </text>
        </g>
      )}

      {/* Panamá */}
      <circle cx={panama.x} cy={panama.y} r="8" fill="#EF4444" stroke="#FFF" strokeWidth="2.5" />
      <text x={panamaLabel.x} y={panamaLabel.y + 6} textAnchor="middle" fontSize="16" fontWeight="900" fill="#FCA5A5" paintOrder="stroke" stroke="#0F172A" strokeWidth="5">
        Panamá
      </text>

      {/* Sombra de la Luna sobre la Tierra (eclipse solar) */}
      {solar && (
        <polygon
          points={`${moon.x},${moon.y - moonR} ${moon.x},${moon.y + moonR} ${cx - R + 2},${cy + 12} ${cx - R + 2},${cy - 12}`}
          fill="#020617"
          opacity="0.55"
        />
      )}

      {/* Luna */}
      {showMoon && (
        <g
          role={movable ? 'slider' : 'img'}
          tabIndex={movable ? 0 : undefined}
          aria-label="Luna"
          aria-valuenow={movable ? Math.round(norm(moonAngle)) : undefined}
          aria-valuemin={movable ? 0 : undefined}
          aria-valuemax={movable ? 359 : undefined}
          data-demo="moon"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
          className={movable ? 'cursor-grab outline-none [&:focus-visible>circle.focus]:opacity-100' : undefined}
        >
          <circle cx={moon.x} cy={moon.y} r={moonR + 16} fill="transparent" />
          <circle className="focus" cx={moon.x} cy={moon.y} r={moonR + 8} fill="none" stroke="#38BDF8" strokeWidth="3" opacity="0" />
          {pulseMoon && (
            <circle cx={moon.x} cy={moon.y} r={moonR + 10} fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="5 5" className="svg-pulse" />
          )}
          <circle cx={moon.x} cy={moon.y} r={moonR} fill={lunar ? '#B91C1C' : '#334155'} />
          {!lunar && <path d={moonLit} fill="#E2E8F0" />}
          {lunar && <circle cx={moon.x} cy={moon.y} r={moonR} fill="#F87171" opacity="0.55" />}
          <text x={moon.x} y={moon.y + moonR + 22} textAnchor="middle" fontSize="16" fontWeight="800" fill="#E2E8F0" paintOrder="stroke" stroke="#0F172A" strokeWidth="5">
            Luna
          </text>
          {pointer === 'moon' && (
            <text x={moon.x} y={moon.y - moonR - 14} textAnchor="middle" fontSize="32" className="svg-bounce">
              👇
            </text>
          )}
        </g>
      )}

      {(solar || lunar) && (
        <text x={cx} y={34} textAnchor="middle" fontSize="24" fontWeight="900" fill="#FBBF24" paintOrder="stroke" stroke="#0F172A" strokeWidth="6">
          {solar ? '¡Eclipse solar!' : '¡Eclipse lunar!'}
        </text>
      )}
    </svg>
  );
}
