import { useEffect, useId, useRef, useState } from 'react';
import { BODY_BY_ID, REAL, jumpOn, weightOn } from '../../data/planetsData';
import { BodyGlyph, BodyGradients } from './BodyGlyph';
import AstroAvatar from '../astro/AstroAvatar';
import { prefersReducedMotion } from './SolarSystem';

// Misión 4 · Báscula interplanetaria: Astro sobre la báscula (con su salto) y la Tierra junto al planeta elegido,
// las dos esferas a escala real entre ellas.
const MAX_JUMP_CM = 150; // la animación llega hasta aquí; el valor real se muestra en texto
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

// Tamaño real del recuadro en pantalla, para que las letras no se achiquen con los planetas grandes
function useBoxSize(ref) {
  const [size, setSize] = useState(null);
  useEffect(() => {
    if (!ref.current) return undefined;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setSize({ width, height });
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return size;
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
  const prefix = `gs${useId().replace(/:/g, '')}`;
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
    <div ref={boxRef} className="h-full w-full">
      <svg viewBox={`0 0 ${L.w} ${L.h}`} className="h-full w-full" role="img" aria-label={`${planet.name} junto a la Tierra, a escala: ${widthText(planetId)}`}>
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

/**
 * - planetId: planeta donde se pesa
 * - earthKg: peso en la Tierra
 * - jumpKey: al cambiar, Astro salta
 * - onJumped(): avisa cuando termina el salto
 */
export default function GravityStage({ planetId, earthKg, jumpKey = 0, onJumped }) {
  const planet = BODY_BY_ID[planetId];
  const zoneRef = useRef(null);
  const astroRef = useRef(null);
  const g = REAL[planetId].gravity;
  const kg = weightOn(planetId, earthKg);
  const cm = jumpOn(planetId);

  useEffect(() => {
    if (!jumpKey || !astroRef.current || !zoneRef.current) return;
    const room = zoneRef.current.clientHeight - astroRef.current.offsetHeight - 70;
    const px = Math.max(8, (Math.min(cm, MAX_JUMP_CM) / MAX_JUMP_CM) * room);
    const duration = prefersReducedMotion() ? 200 : Math.min(2600, 700 / Math.sqrt(g));
    const anim = astroRef.current.animate(
      [
        { transform: 'translateY(0)', easing: 'cubic-bezier(.2,.7,.4,1)' },
        { transform: `translateY(-${px}px)`, easing: 'cubic-bezier(.6,0,.8,.3)' },
        { transform: 'translateY(0)' },
      ],
      { duration },
    );
    anim.onfinish = () => onJumped?.();
    return () => anim.cancel();
  }, [jumpKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="grid h-full gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      {/* Zona del salto: regla en cm, Astro sobre la báscula y el suelo del planeta */}
      <div ref={zoneRef} className="relative flex min-h-64 flex-col justify-end overflow-hidden rounded-2xl bg-space/70 px-3 pb-3">
        <div className="pointer-events-none absolute bottom-[4.4rem] left-2 top-3 flex flex-col justify-between text-[11px] font-bold text-ink-soft" aria-hidden="true">
          {[150, 100, 50, 0].map((n) => (
            <span key={n} className="flex items-center gap-1">
              <span className="h-px w-3 bg-ink-soft" /> {n} cm
            </span>
          ))}
        </div>
        <div className="relative mx-auto flex flex-col items-center">
          <div ref={astroRef}>
            <AstroAvatar mood="idle" size={78} />
          </div>
          <div className="w-36 rounded-xl border-2 border-edge bg-card px-2 py-1 text-center shadow-lg">
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">Báscula</p>
            <p className="font-mono text-2xl font-black text-success" aria-live="polite">
              {fmt(kg)} kg
            </p>
          </div>
        </div>
        <div
          className="mt-2 h-6 rounded-full"
          style={{ background: `linear-gradient(90deg, ${planet.colors[1]}, ${planet.colors[0]}, ${planet.colors[1]})` }}
          aria-hidden="true"
        />
        <p className="mt-1 text-center text-sm font-bold">
          Suelo de {planet.name === 'Tierra' ? 'la Tierra' : planet.name} · salto: <span className="text-astro">{cm} cm</span>
          {cm > MAX_JUMP_CM && <span className="text-ink-soft"> (la regla llega a 150)</span>}
        </p>
      </div>

      {/* Tamaños a escala */}
      <div className="h-60 rounded-2xl bg-space/70 p-2 sm:h-auto sm:min-h-48">
        <Spheres planetId={planetId} />
      </div>
    </div>
  );
}
