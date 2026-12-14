import { useId, useRef } from 'react';
import { gap, hourText, isLunarEclipse, isSolarEclipse, norm, phaseAt, polar } from './lunar';
import { useBoxSize } from '../../hooks/useBoxSize';
import { useDial } from '../../hooks/useDial';

// Misión 3 · Laboratorio visto desde arriba: el Sol a la izquierda, la Tierra en el centro y la Luna en su órbita.
// Todo se mueve directamente: se arrastra (mouse o dedo), se toca un punto o se usan las flechas del teclado.
// Tamaños y distancias NO están a escala.
const CX = 560;
const CY = 225;
const ORBIT = 175;
const MOON = 24;
const SUN_R = 170;
const SNAP = 6; // si la Luna queda muy cerca de la línea, se acomoda justo en ella
const snapMoon = (a) => (gap(a, 0) <= SNAP ? 0 : gap(a, 180) <= SNAP ? 180 : a);

// Arco de círculo entre dos ángulos (crecen en sentido antihorario)
function arc(r, from, to) {
  const a = polar(CX, CY, r, from);
  const b = polar(CX, CY, r, to);
  return `M ${a.x} ${a.y} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 0 ${b.x} ${b.y}`;
}

const LABEL = { textAnchor: 'middle', fontWeight: 900, paintOrder: 'stroke', stroke: '#0F172A', strokeWidth: 5, pointerEvents: 'none' };
const GRAB = 'cursor-grab outline-none active:cursor-grabbing [&:focus-visible>circle.focus]:opacity-100';

/**
 * - earthAngle: dónde está Panamá (0° mirando al Sol = mediodía)
 * - moonAngle: dónde está la Luna (0° entre el Sol y la Tierra)
 * - showMoon: dibujar la Luna (sin ella, la Tierra se ve más grande)
 * - onEarthMove(ángulo, cambio) / onEarthEnd(ángulo): hacen que la Tierra se pueda girar
 * - onMoonMove(ángulo) / onMoonEnd(ángulo): hacen que la Luna se pueda mover
 * - earthTarget / moonTarget: ángulo adonde hay que llevar a Panamá o a la Luna (se marca en amarillo)
 * - turn: grados girados (dibuja el avance de la vuelta); null para no mostrarlo
 * - pulse: 'earth' | 'moon' → lo que toca mover ahora brilla
 * - eclipses: false para no dibujar eclipses aunque la Luna quede en línea (retos de fases)
 */
export default function EarthMoonLab({
  earthAngle,
  moonAngle = 90,
  showMoon = true,
  onEarthMove,
  onEarthEnd,
  onMoonMove,
  onMoonEnd,
  earthTarget = null,
  moonTarget = null,
  turn = null,
  pulse = null,
  eclipses = true,
  ariaLabel = 'Laboratorio con el Sol, la Tierra y la Luna',
}) {
  const id = `lab${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const boxRef = useRef(null);
  const svgRef = useRef(null);
  const box = useBoxSize(boxRef);
  const R = showMoon ? 78 : 125;
  // Sin la Luna sobra alto: el encuadre se cierra y la Tierra se ve más grande
  const H = showMoon ? 460 : 370;
  const y0 = showMoon ? 0 : CY - H / 2;

  // El encuadre se adapta al recuadro: en celular se acerca a la Tierra y el Sol se asoma por la izquierda
  const w = Math.min(1500, Math.max(500, box ? (H * box.width) / box.height : 1000));
  const x0 = CX - (270 + (w - 500) * 0.58);
  const sunEdge = x0 + 45 + (w - 500) * 0.13;
  const sunX = sunEdge - SUN_R;

  const angleAt = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svgRef.current.getScreenCTM().inverse());
    return norm((Math.atan2(p.y - CY, CX - p.x) * 180) / Math.PI);
  };
  const earthDial = useDial({ value: earthAngle, angleAt, onMove: onEarthMove, onEnd: onEarthEnd, relative: true });
  const moonDial = useDial({ value: moonAngle, angleAt, onMove: onMoonMove, onEnd: onMoonEnd, snap: snapMoon });
  const { onKeyDown: moonKeys, ...moonPointer } = moonDial;

  const solar = eclipses && showMoon && isSolarEclipse(moonAngle);
  const lunar = eclipses && showMoon && isLunarEclipse(moonAngle);
  const moon = polar(CX, CY, ORBIT, moonAngle);
  const panama = polar(CX, CY, R * 0.88, earthAngle);
  // El rótulo va por fuera de la Tierra; a los lados no cabe sin tapar el punto, así que sube un poco
  const outside = polar(CX, CY, R + 32, earthAngle);
  const panamaLabel = Math.abs(outside.y - CY) < R * 0.6 ? { x: panama.x, y: panama.y - 28 } : outside;
  const earthGoal = earthTarget === null ? null : polar(CX, CY, R * 0.88, earthTarget);
  const moonGoal = moonTarget === null || !showMoon ? null : polar(CX, CY, ORBIT, moonTarget);
  const moonThere = moonGoal && gap(moonAngle, moonTarget) < 5;
  const turned = turn === null ? 0 : Math.min(359.9, Math.abs(turn));

  // Media Luna iluminada: la mitad que mira al Sol (izquierda)
  const moonLit = `M ${moon.x} ${moon.y - MOON} A ${MOON} ${MOON} 0 0 0 ${moon.x} ${moon.y + MOON} Z`;

  // Como control deslizante para teclado y lectores de pantalla
  const slider = (label, value, text) => ({
    role: 'slider',
    tabIndex: 0,
    'aria-label': label,
    'aria-valuemin': 0,
    'aria-valuemax': 360,
    'aria-valuenow': Math.round(norm(value)),
    'aria-valuetext': text,
    className: GRAB,
    style: { outline: 'none' },
  });

  return (
    <div ref={boxRef} className="relative aspect-[8/7] w-full sm:aspect-[2/1] lg:aspect-auto lg:h-full">
      <svg
        ref={svgRef}
        viewBox={`${x0} ${y0} ${w} ${H}`}
        className="absolute inset-0 h-full w-full select-none"
        role="group"
        aria-label={ariaLabel}
        style={{ touchAction: onEarthMove || onMoonMove ? 'none' : undefined }}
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
            <circle cx={CX} cy={CY} r={R} />
          </clipPath>
          <marker id={`${id}-tip`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#FBBF24" />
          </marker>
        </defs>

        {/* Luz del Sol hacia la derecha */}
        <rect x={sunX} y={CY - R - 20} width={CX - sunX} height={(R + 20) * 2} fill={`url(#${id}-rays)`} style={{ filter: 'blur(14px)' }} />
        <circle cx={sunX} cy={CY} r={SUN_R + 22} fill="#F59E0B" opacity="0.15" />
        <circle cx={sunX} cy={CY} r={SUN_R} fill={`url(#${id}-sun)`} />
        <text x={(x0 + sunEdge) / 2} y={CY + 6} textAnchor="middle" fontSize="20" fontWeight="900" fill="#78350F">
          Sol
        </text>

        {/* Sombra de la Tierra hacia la derecha (donde la Luna se oscurece en el eclipse lunar) */}
        <rect x={CX} y={CY - R} width={x0 + w - CX} height={R * 2} fill={`url(#${id}-shadow)`} />

        {/* Órbita de la Luna: también se puede tocar para llevarla allí */}
        {showMoon && (
          <circle cx={CX} cy={CY} r={ORBIT} fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="4 8" opacity="0.7" />
        )}
        {showMoon && onMoonMove && (
          <circle
            cx={CX}
            cy={CY}
            r={ORBIT}
            fill="none"
            stroke="transparent"
            strokeWidth="56"
            pointerEvents="stroke"
            className="cursor-pointer"
            {...moonPointer}
          />
        )}

        {/* Tierra: océano, continentes que giran y la mitad de noche fija (la que no mira al Sol) */}
        <g {...(onEarthMove ? slider('Girar la Tierra', earthAngle, `En Panamá: ${hourText(earthAngle)}`) : {})} {...earthDial}>
          {onEarthMove && <circle cx={CX} cy={CY} r={R + 24} fill="transparent" />}
          <circle className="focus opacity-0" cx={CX} cy={CY} r={R + 7} fill="none" stroke="#38BDF8" strokeWidth="4" />
          <g clipPath={`url(#${id}-earth)`}>
            <circle cx={CX} cy={CY} r={R} fill={`url(#${id}-ocean)`} />
            <g transform={`rotate(${-earthAngle} ${CX} ${CY})`}>
              <path
                d={`M ${CX - R * 0.98} ${CY - R * 0.35} q ${R * 0.2} ${-R * 0.45} ${R * 0.6} ${-R * 0.5} q ${R * 0.25} ${R * 0.2} ${R * 0.05} ${R * 0.45} q ${-R * 0.2} ${R * 0.15} ${-R * 0.35} ${R * 0.35} z`}
                fill="#22C55E"
              />
              <path
                d={`M ${CX - R * 0.9} ${CY + R * 0.12} q ${R * 0.35} ${R * 0.05} ${R * 0.45} ${R * 0.35} q ${-R * 0.05} ${R * 0.35} ${-R * 0.3} ${R * 0.4} q ${-R * 0.2} ${-R * 0.3} ${-R * 0.15} ${-R * 0.75} z`}
                fill="#16A34A"
              />
              <ellipse cx={CX + R * 0.45} cy={CY - R * 0.25} rx={R * 0.3} ry={R * 0.22} fill="#22C55E" />
              <ellipse cx={CX + R * 0.35} cy={CY + R * 0.45} rx={R * 0.22} ry={R * 0.16} fill="#16A34A" />
              <circle cx={CX} cy={CY} r={R * 0.16} fill="#F8FAFC" opacity="0.85" />
            </g>
            <rect x={CX} y={CY - R} width={R} height={R * 2} fill="#020617" opacity="0.62" />
            {solar && <circle cx={CX - R + 4} cy={CY} r="14" fill="#020617" opacity="0.75" />}
          </g>
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="#93C5FD" strokeWidth="2" opacity="0.6" />
          <text x={CX - R * 0.42} y={CY + R * 0.42} {...LABEL} strokeWidth="4" fontSize={R * 0.2} fill="#FDE68A">
            DÍA
          </text>
          <text x={CX + R * 0.42} y={CY + R * 0.42} {...LABEL} strokeWidth="4" fontSize={R * 0.2} fill="#BAE6FD">
            NOCHE
          </text>

          {/* Flechas: la Tierra se puede girar */}
          {pulse === 'earth' && (
            <g className="svg-pulse" pointerEvents="none">
              <path d={arc(R + 14, 205, 245)} fill="none" stroke="#FBBF24" strokeWidth="5" strokeLinecap="round" markerEnd={`url(#${id}-tip)`} />
              <path d={arc(R + 14, 25, 65)} fill="none" stroke="#FBBF24" strokeWidth="5" strokeLinecap="round" markerEnd={`url(#${id}-tip)`} />
            </g>
          )}

          {/* Avance de la vuelta completa */}
          {turn !== null && (
            <g pointerEvents="none">
              <circle cx={CX} cy={CY} r={R + 14} fill="none" stroke="#334155" strokeWidth="9" />
              {turned > 1 && (
                <path
                  d={turn > 0 ? arc(R + 14, earthAngle - turned, earthAngle) : arc(R + 14, earthAngle, earthAngle + turned)}
                  fill="none"
                  stroke="#FBBF24"
                  strokeWidth="9"
                  strokeLinecap="round"
                />
              )}
            </g>
          )}

          {/* Meta: dónde debe quedar Panamá */}
          {earthGoal && (
            <circle
              data-demo="earth-goal"
              cx={earthGoal.x}
              cy={earthGoal.y}
              r="20"
              fill="#FBBF2433"
              stroke="#FBBF24"
              strokeWidth="4"
              strokeDasharray="6 4"
              className="svg-pulse"
            />
          )}

          {/* Panamá */}
          <circle data-demo="panama" cx={panama.x} cy={panama.y} r="11" fill="#EF4444" stroke="#FFF" strokeWidth="3" />
          <text x={panamaLabel.x} y={panamaLabel.y + 6} {...LABEL} fontSize="19" fill="#FCA5A5">
            Panamá
          </text>
        </g>

        {/* Sombra de la Luna sobre la Tierra (eclipse solar) */}
        {solar && (
          <polygon
            points={`${moon.x},${moon.y - MOON} ${moon.x},${moon.y + MOON} ${CX - R + 2},${CY + 12} ${CX - R + 2},${CY - 12}`}
            fill="#020617"
            opacity="0.55"
            pointerEvents="none"
          />
        )}

        {/* Meta: adónde llevar la Luna */}
        {moonGoal && !moonThere && (
          <g pointerEvents="none">
            <circle
              data-demo="moon-goal"
              cx={moonGoal.x}
              cy={moonGoal.y}
              r={MOON + 5}
              fill="#FBBF2433"
              stroke="#FBBF24"
              strokeWidth="4"
              strokeDasharray="7 5"
              className="svg-pulse"
            />
            {gap(moonAngle, moonTarget) > 25 && (
              <text x={moonGoal.x} y={moonGoal.y + 7} {...LABEL} fontSize="18" fill="#FBBF24">
                aquí
              </text>
            )}
          </g>
        )}

        {/* Luna */}
        {showMoon && (
          <g
            {...(onMoonMove ? slider('Mover la Luna', moonAngle, phaseAt(moonAngle).name) : { role: 'img', 'aria-label': 'Luna' })}
            onKeyDown={moonKeys}
            {...moonPointer}
          >
            <circle cx={moon.x} cy={moon.y} r={MOON + 20} fill="transparent" />
            <circle className="focus opacity-0" cx={moon.x} cy={moon.y} r={MOON + 14} fill="none" stroke="#38BDF8" strokeWidth="4" />
            {pulse === 'moon' && (
              <circle cx={moon.x} cy={moon.y} r={MOON + 9} fill="none" stroke="#FBBF24" strokeWidth="3" className="svg-pulse" />
            )}
            <circle data-demo="moon" cx={moon.x} cy={moon.y} r={MOON} fill={lunar ? '#B91C1C' : '#334155'} />
            {!lunar && <path d={moonLit} fill="#E2E8F0" />}
            {lunar && <circle cx={moon.x} cy={moon.y} r={MOON} fill="#F87171" opacity="0.55" />}
            <text x={moon.x} y={moon.y + MOON + 22} {...LABEL} fontSize="18" fill="#E2E8F0">
              Luna
            </text>
          </g>
        )}

        {(solar || lunar) && (
          <text x={CX} y={34} {...LABEL} fontSize="26" strokeWidth="6" fill="#FBBF24">
            {solar ? '¡Eclipse solar!' : '¡Eclipse lunar!'}
          </text>
        )}
      </svg>
    </div>
  );
}
