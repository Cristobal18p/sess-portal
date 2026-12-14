import { useEffect, useId, useRef, useState } from 'react';
import { BODY_BY_ID, REAL, jumpOn, weightOn } from '../../data/planetsData';
import { BodyGlyph, BodyGradients } from './BodyGlyph';
import AstroAvatar from '../astro/AstroAvatar';
import { prefersReducedMotion } from './SolarSystem';
import { useBoxSize } from '../../hooks/useBoxSize';

// Misión 4 · Báscula interplanetaria: Astro sobre la báscula (se toca para que salte), la comparación de su peso
// con la Tierra y las dos esferas a escala real entre ellas.
const RULER_CM = 100; // alto de la regla; el salto más alto es de 79 cm
const EARTH_JUMP = jumpOn('earth');
const ASTRO_W = 62;
const ASTRO_H = 72.4; // proporción del dibujo de Astro: 120 × 140
const MAX_GRAVITY = Math.max(...Object.values(REAL).map((r) => r.gravity));
const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

// Ancho del planeta en palabras, comparado con la Tierra
export function widthText(id) {
  const d = REAL[id].diameter;
  if (id === 'earth') return '1 Tierra';
  if (d < 0.5) return 'menos de la mitad que la Tierra';
  if (d < 0.8) return 'la mitad que la Tierra';
  if (d < 1) return 'casi como la Tierra';
  return `unas ${Math.round(d)} Tierras de ancho`;
}

// Peso en palabras, comparado con la Tierra
export function weightText(id) {
  const g = REAL[id].gravity;
  if (id === 'earth') return 'lo de siempre';
  if (g < 0.5) return 'menos de la mitad';
  if (g < 1) return 'un poco menos';
  if (g < 1.1) return 'casi lo mismo';
  if (g < 2) return 'un poco más';
  return 'más del doble';
}

function Label({ x, y, name, detail, k }) {
  return (
    <text x={x} y={y} textAnchor="middle" fill="#F1F5F9">
      <tspan fontSize={18 * k} fontWeight="900">
        {name}
      </tspan>
      <tspan x={x} dy={21 * k} fontSize={15 * k} fontWeight="800" fill="#FBBF24">
        {detail}
      </tspan>
    </text>
  );
}

// Ubica la Tierra, el planeta y los rótulos; k = cuánto se agranda el texto dentro del dibujo
function layout(planet, pr, k) {
  const unit = 16;
  const ext = planet.rings ? pr * 2.1 : pr; // los anillos de Saturno ocupan el doble de ancho
  const ex = Math.max(60, 58 * k);
  const px = Math.max(ex + 190 * k, ex + unit + 50 * k + ext);
  const w = Math.max(420, px + Math.max(ext, 135 * k) + 15);
  const top = Math.max(pr, unit);
  const h = top * 2 + 74 * k + 16;
  const cy = top + 10;
  return { unit, ex, px, w, h, cy, labelY: cy + top + 26 * k };
}

function Spheres({ planetId }) {
  const prefix = `gs${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const boxRef = useRef(null);
  const box = useBoxSize(boxRef);
  const earth = BODY_BY_ID.earth;
  const planet = BODY_BY_ID[planetId];
  const pr = 16 * REAL[planetId].diameter;

  // El dibujo se ajusta al recuadro: se busca k para que las letras midan siempre lo mismo en pantalla
  let k = 1;
  let L = layout(planet, pr, k);
  if (box) {
    for (let i = 0; i < 4; i += 1) {
      const scale = Math.min(box.width / L.w, box.height / L.h);
      k = Math.min(8, Math.max(0.7, 1 / scale));
      L = layout(planet, pr, k);
    }
  }

  return (
    <div ref={boxRef} className="relative min-h-36 flex-1">
      <svg
        viewBox={`0 0 ${L.w} ${L.h}`}
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label={`${planet.name} junto a la Tierra, a escala: ${widthText(planetId)}`}
      >
        <BodyGradients prefix={prefix} />
        <BodyGlyph body={earth} x={L.ex} y={L.cy} r={L.unit} prefix={prefix} />
        <Label x={L.ex} y={L.labelY} name="Tierra" detail="1 Tierra" k={k} />
        {planetId !== 'earth' && (
          <>
            <BodyGlyph body={{ ...planet, tilted: false }} x={L.px} y={L.cy} r={pr} prefix={prefix} />
            <Label x={L.px} y={L.labelY} name={planet.name} detail={widthText(planetId)} k={k} />
          </>
        )}
      </svg>
    </div>
  );
}

// Una barra de la comparación: nombre, barra y kilos
function WeightBar({ name, kg, share, color }) {
  return (
    <div className="flex items-center gap-2 font-extrabold">
      <span className="w-20 shrink-0 leading-tight">{name}</span>
      <span className="h-4 min-w-0 flex-1 overflow-hidden rounded-full bg-space" aria-hidden="true">
        <span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${share * 100}%`, background: color }} />
      </span>
      <span className="w-20 shrink-0 text-right font-mono">{fmt(kg)} kg</span>
    </div>
  );
}

/**
 * - planetId: planeta donde se pesa
 * - earthKg: peso en la Tierra
 * - jumpKey: al cambiar, Astro salta
 * - onJump(): el niño tocó a Astro
 * - onJumped(): avisa cuando termina el salto
 * - glowAstro: ahora toca hacerlo saltar
 */
export default function GravityStage({ planetId, earthKg, jumpKey = 0, onJump, onJumped, glowAstro = false }) {
  const planet = BODY_BY_ID[planetId];
  const airRef = useRef(null);
  const astroRef = useRef(null);
  const animRef = useRef(null);
  const air = useBoxSize(airRef);
  const [landed, setLanded] = useState(false); // ya saltó en este planeta: se muestra hasta dónde llegó
  const g = REAL[planetId].gravity;
  const kg = weightOn(planetId, earthKg);
  const cm = jumpOn(planetId);
  const place = planetId === 'earth' ? 'la Tierra' : planet.name;

  // Lugar libre sobre la cabeza de Astro: la regla y el salto usan la misma medida
  const room = Math.max(20, (air?.height ?? 160) - ASTRO_H - 10);
  const up = (n) => (Math.min(n, RULER_CM) / RULER_CM) * room;

  // Cambiar de planeta corta el salto
  useEffect(() => {
    setLanded(false);
    return () => animRef.current?.cancel();
  }, [planetId]);

  useEffect(() => {
    if (!jumpKey || !astroRef.current) return undefined;
    const duration = prefersReducedMotion() ? 200 : Math.min(2600, 1000 / Math.sqrt(g));
    const anim = astroRef.current.animate(
      [
        { transform: 'translateY(0)', easing: 'cubic-bezier(.2,.7,.4,1)' },
        { transform: `translateY(-${up(cm)}px)`, easing: 'cubic-bezier(.6,0,.8,.3)' },
        { transform: 'translateY(0)' },
      ],
      { duration },
    );
    animRef.current = anim;
    anim.onfinish = () => {
      setLanded(true);
      onJumped?.();
    };
    return () => anim.cancel();
  }, [jumpKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="grid h-full gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      {/* Astro sobre la báscula. La regla mide el salto desde sus pies. */}
      <div className="flex min-h-64 flex-col overflow-hidden rounded-2xl bg-space/70 px-3 pb-2 pt-1 lg:min-h-56">
        <div ref={airRef} className="relative min-h-0 flex-1">
          <div className="pointer-events-none absolute inset-0 text-xs font-bold leading-none text-ink-soft" aria-hidden="true">
            {[0, 50, 100].map((n) => (
              <span key={n} className="absolute left-0 flex translate-y-1/2 items-center gap-1" style={{ bottom: up(n) }}>
                <span className="h-px w-3 bg-ink-soft" /> {n} cm
              </span>
            ))}
            <span className="absolute right-0 flex translate-y-1/2 items-center gap-1 text-sky-300" style={{ bottom: up(EARTH_JUMP) }}>
              {EARTH_JUMP} cm 🌍
            </span>
            {landed && planetId !== 'earth' && (
              <span
                className="animate-pop absolute right-0 text-sm font-black text-astro"
                style={{ bottom: up(cm) - 7 + (Math.abs(up(cm) - up(EARTH_JUMP)) < 14 ? (cm < EARTH_JUMP ? -14 : 14) : 0) }}
              >
                {cm} cm
              </span>
            )}
          </div>
          <button
            ref={astroRef}
            type="button"
            data-demo="jump"
            onClick={onJump}
            aria-label={`Hacer saltar a Astro en ${place}`}
            title="Tócame y salto"
            className={`absolute bottom-0 left-1/2 rounded-full ${glowAstro ? 'animate-ring' : ''}`}
            style={{ width: ASTRO_W, marginLeft: -ASTRO_W / 2 }}
          >
            <AstroAvatar mood="idle" size={ASTRO_W} className="block" />
          </button>
        </div>
        <div className="mx-auto w-40 rounded-xl border-2 border-edge bg-card px-2 py-0.5 text-center shadow-lg">
          <p className="font-mono text-2xl font-black leading-tight text-success" aria-live="polite">
            {fmt(kg)} kg
          </p>
        </div>
        <div
          className="mt-1 h-4 rounded-full"
          style={{ background: `linear-gradient(90deg, ${planet.colors[1]}, ${planet.colors[0]}, ${planet.colors[1]})` }}
          aria-hidden="true"
        />
        <p className="mt-0.5 text-center text-sm font-bold">Astro en {place}</p>
      </div>

      <div className="flex min-h-0 flex-col gap-2 rounded-2xl bg-space/70 p-2">
        {/* Comparación del peso, en barras y en palabras */}
        <div className="flex flex-col gap-1 rounded-xl bg-card/80 px-3 py-2">
          <WeightBar name="Tierra" kg={earthKg} share={1 / MAX_GRAVITY} color="#60A5FA" />
          {planetId !== 'earth' && <WeightBar name={planet.name} kg={kg} share={g / MAX_GRAVITY} color="#FBBF24" />}
          <p className="leading-snug">
            {planetId === 'earth' ? (
              'Este es el peso de Astro en casa. ¿Cambiará en otro planeta?'
            ) : (
              <>
                En {planet.name} pesa <strong className="text-astro">{weightText(planetId)}</strong> que en la Tierra.
              </>
            )}
          </p>
        </div>
        <Spheres planetId={planetId} />
      </div>
    </div>
  );
}
