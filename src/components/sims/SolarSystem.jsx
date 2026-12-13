import { useEffect, useId, useRef, useState } from 'react';
import { PLANETS, SUN, periodOf } from '../../data/planetsData';
import { BodyGlyph, BodyGradients } from './BodyGlyph';

// Vista inclinada del Sistema Solar: órbitas como elipses para aprovechar pantallas anchas.
export const VIEW = { w: 1000, h: 600, cx: 500, cy: 300, tilt: 0.56 };
export const orbitRx = (planet) => 112 + (planet.order - 1) * 52;

// Ángulo inicial repartido para que los planetas no salgan alineados
export const startAngle = (planet) => (planet.order * 2.1) % (Math.PI * 2);

export function positionAt(planet, angle) {
  const rx = orbitRx(planet);
  return { x: VIEW.cx + rx * Math.cos(angle), y: VIEW.cy - rx * VIEW.tilt * Math.sin(angle) };
}

export const angleAtTime = (planet, t, start = startAngle(planet)) => start + (2 * Math.PI * t) / periodOf(planet);

// Reloj de la simulación: avanza solo cuando `running` es verdadero.
export function useOrbitClock({ running, speed = 1, initial = 0 }) {
  const [t, setT] = useState(initial);
  const last = useRef(null);
  const speedRef = useRef(speed);
  speedRef.current = speed;

  useEffect(() => {
    if (!running) {
      last.current = null;
      return undefined;
    }
    let frame;
    const tick = (now) => {
      if (last.current !== null) {
        const dt = Math.min((now - last.current) / 1000, 0.1);
        setT((prev) => prev + dt * speedRef.current);
      }
      last.current = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  return [t, setT];
}

export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function hitRadius(body) {
  return Math.max(body.size + 14, 36);
}

function Body({ body, x, y, prefix, label, highlighted, pulsing, pointed, dimmed, onClick }) {
  const clickable = Boolean(onClick);
  const r = hitRadius(body);
  const handleKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick(body.id);
    }
  };
  return (
    <g
      opacity={dimmed ? 0.35 : 1}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      aria-label={clickable ? body.name : undefined}
      onClick={clickable ? (e) => onClick(body.id, e) : undefined}
      onKeyDown={clickable ? handleKey : undefined}
      className={clickable ? 'cursor-pointer outline-none [&:focus-visible>circle.focus]:opacity-100' : undefined}
    >
      <circle cx={x} cy={y} r={r} fill="transparent" />
      <circle className="focus" cx={x} cy={y} r={r} fill="none" stroke="#38BDF8" strokeWidth="3" opacity="0" />
      {pulsing && (
        <circle cx={x} cy={y} r={body.size + 9} fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="5 5" className="svg-pulse" />
      )}
      {highlighted && <circle cx={x} cy={y} r={body.size + 8} fill="none" stroke="#38BDF8" strokeWidth="4" />}
      <BodyGlyph body={body} x={x} y={y} prefix={prefix} />
      {label && (
        <text
          x={x}
          y={y + body.size + 24}
          textAnchor="middle"
          fontSize="24"
          fontWeight="800"
          fill="#F1F5F9"
          paintOrder="stroke"
          stroke="#0F172A"
          strokeWidth="5"
        >
          {body.name}
        </text>
      )}
      {pointed && (
        <text x={x} y={y - body.size - 16} textAnchor="middle" fontSize="34" className="svg-bounce">
          👇
        </text>
      )}
    </g>
  );
}

/**
 * Dibuja el Sol, las órbitas y los planetas.
 * - angles: { [planetId]: radianes }
 * - visible: ids de planetas que se muestran (por defecto, todos)
 * - labels / highlight / pulse / dimmed: conjuntos de ids
 * - pointer: id al que Astro señala (pista final)
 * - onSelect(id): hace tocables los cuerpos
 * - bodyScale: agranda los planetas (no el Sol ni las órbitas) para que se vean y se toquen mejor en pantallas bajas
 */
export default function SolarSystem({
  angles,
  visible,
  labels = new Set(),
  highlight = new Set(),
  pulse = new Set(),
  dimmed = new Set(),
  pointer = null,
  onSelect,
  children,
  zoom = false,
  fill = false,
  bodyScale = 1,
  ariaLabel = 'Simulador del Sistema Solar',
}) {
  const prefix = `ss${useId().replace(/:/g, '')}`;
  const shown = PLANETS.filter((p) => !visible || visible.includes(p.id)).map((p) => (bodyScale === 1 ? p : { ...p, size: p.size * bodyScale }));
  const placed = shown.map((p) => ({ planet: p, ...positionAt(p, angles[p.id] ?? startAngle(p)) }));
  const behind = placed.filter((p) => p.y < VIEW.cy);
  const front = placed.filter((p) => p.y >= VIEW.cy);

  // Dos planetas pueden quedar muy juntos: gana el más cercano al toque, no el que esté dibujado encima
  const svgRef = useRef(null);
  const select = (id, e) => {
    const ctm = e && svgRef.current?.getScreenCTM?.();
    if (!ctm) {
      onSelect(id);
      return;
    }
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const spots = [{ id: 'sun', x: VIEW.cx, y: VIEW.cy, size: SUN.size }, ...placed.map(({ planet, x, y }) => ({ id: planet.id, x, y, size: planet.size }))];
    const dist = (s) => Math.hypot(s.x - p.x, s.y - p.y) - s.size;
    onSelect(spots.reduce((best, s) => (dist(s) < dist(best) ? s : best)).id);
  };
  const handleSelect = onSelect ? select : undefined;

  const renderPlanet = ({ planet, x, y }) => (
    <Body
      key={planet.id}
      body={planet}
      x={x}
      y={y}
      prefix={prefix}
      label={labels.has(planet.id)}
      highlighted={highlight.has(planet.id)}
      pulsing={pulse.has(planet.id)}
      pointed={pointer === planet.id}
      dimmed={dimmed.has(planet.id)}
      onClick={handleSelect}
    />
  );

  // zoom: acerca la cámara a las órbitas visibles (útil cuando se muestran pocos planetas)
  let viewBox = `0 0 ${VIEW.w} ${VIEW.h}`;
  if (zoom && shown.length) {
    const outer = Math.max(...shown.map(orbitRx));
    const w = outer + 90;
    const h = Math.max(outer * VIEW.tilt + 75, w * 0.42);
    viewBox = `${VIEW.cx - w} ${VIEW.cy - h} ${w * 2} ${h * 2}`;
  }

  return (
    <svg
      ref={svgRef}
      viewBox={viewBox}
      className={`mx-auto w-full select-none ${fill ? 'h-full' : 'h-auto max-h-[var(--sim-max,62vh)]'}`}
      role="group"
      aria-label={ariaLabel}
    >
      <BodyGradients prefix={prefix} />
      {shown.map((p) => (
        <ellipse
          key={p.id}
          cx={VIEW.cx}
          cy={VIEW.cy}
          rx={orbitRx(p)}
          ry={orbitRx(p) * VIEW.tilt}
          fill="none"
          stroke={highlight.has(p.id) ? '#38BDF8' : '#475569'}
          strokeWidth={highlight.has(p.id) ? 3.5 : 1.5}
          strokeDasharray={highlight.has(p.id) ? undefined : '3 6'}
          opacity={dimmed.has(p.id) ? 0.3 : 0.9}
        />
      ))}
      {children}
      {behind.map(renderPlanet)}
      <Body
        body={SUN}
        x={VIEW.cx}
        y={VIEW.cy}
        prefix={prefix}
        label={labels.has('sun')}
        highlighted={highlight.has('sun')}
        pulsing={pulse.has('sun')}
        pointed={pointer === 'sun'}
        onClick={handleSelect}
      />
      {front.map(renderPlanet)}
    </svg>
  );
}
