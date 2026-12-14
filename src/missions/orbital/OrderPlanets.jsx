import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { ASTRO } from '../../data/astroLines';
import { ORDINAL_WORDS, PLANETS, SUN } from '../../data/planetsData';
import { BodyGlyph, BodyGradients, BodyIcon } from '../../components/sims/BodyGlyph';
import HandDemo, { useHandDemo } from '../../components/sims/HandDemo';

// Nivel 1 · Ordena: tocar un planeta de la bandeja y luego su órbita.
const SUN_X = 20;
const MID_Y = 150;
const slotX = (order) => 165 + (order - 1) * 111;

// Detecta si la pantalla es >= 640 px para usar órbitas horizontales o verticales (móvil).
function useWide() {
  const [wide, setWide] = useState(() => (typeof window === 'undefined' ? true : window.matchMedia('(min-width: 640px)').matches));
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const onChange = (e) => setWide(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return wide;
}

// Geometría de cada órbita y su casilla según orientación (horizontal en escritorio, vertical en celular).
function slotGeom(order, wide) {
  if (wide) {
    const x = slotX(order);
    const r = x - SUN_X;
    const a = 0.5;
    return {
      cx: x,
      cy: MID_Y,
      slotR: 40,
      arc: `M ${SUN_X + r * Math.cos(a)} ${MID_Y - r * Math.sin(a)} A ${r} ${r} 0 0 1 ${SUN_X + r * Math.cos(a)} ${MID_Y + r * Math.sin(a)}`,
      labelProps: { x, y: MID_Y + 68, textAnchor: 'middle', fontSize: 19 },
      numSize: 26,
      pointerPos: { x, y: MID_Y - 56 },
    };
  }
  const sunY = -28;
  const r = 68 + order * 53;
  const side = order % 2 ? -1 : 1;
  const cx = 180 + side * 58;
  const cy = sunY + Math.sqrt(r * r - 58 * 58);
  const span = Math.min(165, r * 0.92);
  const edgeY = sunY + Math.sqrt(r * r - span * span);
  return {
    cx,
    cy,
    slotR: 28,
    arc: `M ${180 - span} ${edgeY} A ${r} ${r} 0 0 0 ${180 + span} ${edgeY}`,
    labelProps: { x: cx - side * 38, y: cy + 6, textAnchor: side < 0 ? 'start' : 'end', fontSize: 18 },
    numSize: 22,
    pointerPos: { x: cx, y: cy - 34 },
  };
}

function shuffled(list) {
  const copy = [...list];
  do {
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
  } while (copy.every((p, i) => p.order === i + 1));
  return copy;
}

export default function OrderPlanets({ hintLevel, finished, onProgress, onMistake, onComplete }) {
  const prefix = `ord${useId().replace(/:/g, '')}`;
  const wide = useWide();
  const { setAstro } = useSession();
  const tray = useMemo(() => shuffled(PLANETS), []);
  const [placed, setPlaced] = useState({}); // order -> planet
  const [picked, setPicked] = useState(null);
  const [wrongSlot, setWrongSlot] = useState(null);
  const boxRef = useRef(null);
  const demo = useHandDemo('orbital-order');

  const placedIds = new Set(Object.values(placed).map((p) => p.id));
  const nextEmpty = PLANETS.find((p) => !placed[p.order]);
  const showMe = hintLevel >= 3 && nextEmpty && !finished;

  const pick = (planet) => {
    if (finished || placedIds.has(planet.id)) return;
    setPicked(planet);
  };

  const drop = (order) => {
    if (finished || placed[order]) return;
    if (!picked) {
      setAstro('hint', 'Primero toca un planeta de abajo.');
      return;
    }
    onProgress();
    if (picked.order !== order) {
      setWrongSlot(order);
      window.setTimeout(() => setWrongSlot(null), 400);
      onMistake(
        `${picked.name === 'Tierra' ? 'La Tierra' : picked.name} es el ${ORDINAL_WORDS[picked.order]} planeta desde el Sol, y esa es la órbita del ${ORDINAL_WORDS[order].replace(/^(primer|tercer)$/, '$1o')}. Cuenta las órbitas desde el Sol.`,
      );
      return;
    }
    const next = { ...placed, [order]: picked };
    setPlaced(next);
    setPicked(null);
    if (Object.keys(next).length === PLANETS.length) onComplete();
    else setAstro('idle', ASTRO.goodMove);
  };

  return (
    <div ref={boxRef} className="relative flex flex-col gap-3 lg:h-full">
      <HandDemo
        containerRef={boxRef}
        targets={['[data-demo="chip-mercury"]', '[data-demo="slot-1"]']}
        playing={demo.playing && !finished}
        onDone={demo.done}
      />
      <div className="rounded-2xl bg-space lg:min-h-48 lg:flex-1">
      <svg
        viewBox={wide ? '0 0 1000 300' : '0 0 360 515'}
        className="mx-auto h-auto w-full select-none lg:h-full"
        role="group"
        aria-label="Órbitas para ordenar"
      >
        <BodyGradients prefix={prefix} />
        <BodyGlyph body={SUN} x={wide ? SUN_X : 180} y={wide ? MID_Y : -28} r={wide ? 95 : 86} prefix={prefix} />
        {PLANETS.map((p) => {
          const g = slotGeom(p.order, wide);
          const glow = (showMe && nextEmpty.order === p.order) || wrongSlot === p.order;
          const color = wrongSlot === p.order ? '#FB7185' : glow ? '#FBBF24' : '#475569';
          const planet = placed[p.order];
          return (
            <g
              key={p.order}
              role="button"
              data-demo={`slot-${p.order}`}
              tabIndex={finished || planet ? -1 : 0}
              aria-label={planet ? `Órbita ${p.order}: ${planet.name}` : `Órbita ${p.order}, vacía`}
              onClick={() => drop(p.order)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), drop(p.order))}
              className={`outline-none ${planet || finished ? '' : 'cursor-pointer'} ${wrongSlot === p.order ? 'animate-wrong' : ''}`}
              style={{ transformBox: 'fill-box' }}
            >
              <path d={g.arc} fill="none" stroke={color} strokeWidth={glow ? 4 : 2} strokeDasharray={planet ? undefined : '4 7'} />
              <circle cx={g.cx} cy={g.cy} r={g.slotR} fill={picked && !planet ? '#38BDF81A' : '#1E293B'} stroke={color} strokeWidth={glow ? 4 : 2} />
              {planet ? (
                <BodyGlyph
                  body={planet}
                  x={g.cx}
                  y={g.cy}
                  r={Math.min(planet.size, wide ? 24 : 18) * (planet.rings ? 0.75 : 1)}
                  prefix={prefix}
                />
              ) : (
                <text x={g.cx} y={g.cy + g.numSize * 0.34} textAnchor="middle" fontSize={g.numSize} fontWeight="900" fill="#64748B">
                  {p.order}
                </text>
              )}
              {planet && (
                <text {...g.labelProps} fontWeight="800" fill="#F1F5F9">
                  {planet.name}
                </text>
              )}
              {showMe && nextEmpty.order === p.order && (
                <text x={g.pointerPos.x} y={g.pointerPos.y} textAnchor="middle" fontSize={wide ? 34 : 28} className="svg-bounce">
                  👇
                </text>
              )}
            </g>
          );
        })}
      </svg>
      </div>

      <div>
        <div className="mb-1.5 flex items-center gap-3">
          <p className="font-bold text-ink-soft">{picked ? `Elegiste ${picked.name}. Ahora toca su órbita.` : 'Toca un planeta:'}</p>
          {!finished && (
            <button
              type="button"
              onClick={demo.replay}
              className="inline-flex items-center gap-1.5 rounded-xl px-2 py-1 text-sm font-bold text-astro hover:bg-edge"
            >
              <HelpCircle size={16} aria-hidden="true" /> ¿Cómo se juega?
            </button>
          )}
        </div>
        <ul className="flex flex-wrap gap-2">
          {tray.map((p) => {
            const used = placedIds.has(p.id);
            const isPicked = picked?.id === p.id;
            const pointed = showMe && nextEmpty.id === p.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  data-demo={`chip-${p.id}`}
                  onClick={() => pick(p)}
                  disabled={used || finished}
                  aria-pressed={isPicked}
                  className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-1.5 font-extrabold transition ${
                    isPicked ? 'border-control bg-control/15' : pointed ? 'animate-ring border-astro' : 'border-edge bg-space hover:border-ink-soft'
                  } ${used ? 'opacity-25' : ''}`}
                >
                  <BodyIcon body={p} size={30} /> {p.name}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
