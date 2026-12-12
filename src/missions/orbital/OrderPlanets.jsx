import { useId, useMemo, useState } from 'react';
import { useSession } from '../../context/SessionContext';
import { ASTRO } from '../../data/astroLines';
import { PLANETS, SUN } from '../../data/planetsData';
import { BodyGlyph, BodyGradients, BodyIcon } from '../../components/sims/BodyGlyph';

// Nivel 1 · Ordena: tocar un planeta de la bandeja y luego su órbita.
const SUN_X = 20;
const MID_Y = 150;
const slotX = (order) => 165 + (order - 1) * 111;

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
  const { setAstro } = useSession();
  const tray = useMemo(() => shuffled(PLANETS), []);
  const [placed, setPlaced] = useState({}); // order -> planet
  const [picked, setPicked] = useState(null);
  const [wrongSlot, setWrongSlot] = useState(null);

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
      onMistake(`Esa no es la órbita de ${picked.name}. ¿Cuál está más cerca del Sol?`);
      return;
    }
    const next = { ...placed, [order]: picked };
    setPlaced(next);
    setPicked(null);
    if (Object.keys(next).length === PLANETS.length) onComplete();
    else setAstro('idle', ASTRO.goodMove);
  };

  return (
    <div className="flex flex-col gap-3 lg:h-full">
      <div className="rounded-2xl bg-space lg:min-h-0 lg:flex-1">
      <svg viewBox="0 0 1000 300" className="mx-auto h-auto w-full select-none lg:h-full" role="group" aria-label="Órbitas para ordenar">
        <BodyGradients prefix={prefix} />
        <BodyGlyph body={SUN} x={SUN_X} y={MID_Y} r={95} prefix={prefix} />
        {PLANETS.map((p) => {
          const x = slotX(p.order);
          const r = x - SUN_X;
          const a = 0.5;
          const glow = (showMe && nextEmpty.order === p.order) || wrongSlot === p.order;
          const color = wrongSlot === p.order ? '#FB7185' : glow ? '#FBBF24' : '#475569';
          const planet = placed[p.order];
          return (
            <g
              key={p.order}
              role="button"
              tabIndex={finished || planet ? -1 : 0}
              aria-label={planet ? `Órbita ${p.order}: ${planet.name}` : `Órbita ${p.order}, vacía`}
              onClick={() => drop(p.order)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), drop(p.order))}
              className={`outline-none ${planet || finished ? '' : 'cursor-pointer'} ${wrongSlot === p.order ? 'animate-wrong' : ''}`}
              style={{ transformBox: 'fill-box' }}
            >
              <path
                d={`M ${SUN_X + r * Math.cos(a)} ${MID_Y - r * Math.sin(a)} A ${r} ${r} 0 0 1 ${SUN_X + r * Math.cos(a)} ${MID_Y + r * Math.sin(a)}`}
                fill="none"
                stroke={color}
                strokeWidth={glow ? 4 : 2}
                strokeDasharray={planet ? undefined : '4 7'}
              />
              <circle cx={x} cy={MID_Y} r="40" fill={picked && !planet ? '#38BDF81A' : '#1E293B'} stroke={color} strokeWidth={glow ? 4 : 2} />
              {planet ? (
                <BodyGlyph body={planet} x={x} y={MID_Y} r={Math.min(planet.size, 24) * (planet.rings ? 0.75 : 1)} prefix={prefix} />
              ) : (
                <text x={x} y={MID_Y + 9} textAnchor="middle" fontSize="26" fontWeight="900" fill="#64748B">
                  {p.order}
                </text>
              )}
              {planet && (
                <text x={x} y={MID_Y + 68} textAnchor="middle" fontSize="19" fontWeight="800" fill="#F1F5F9">
                  {planet.name}
                </text>
              )}
              {showMe && nextEmpty.order === p.order && (
                <text x={x} y={MID_Y - 56} textAnchor="middle" fontSize="34" className="svg-bounce">
                  👇
                </text>
              )}
            </g>
          );
        })}
      </svg>
      </div>

      <div>
        <p className="mb-1.5 font-bold text-ink-soft">{picked ? `Elegiste ${picked.name}. Ahora toca su órbita.` : 'Toca un planeta:'}</p>
        <ul className="flex flex-wrap gap-2">
          {tray.map((p) => {
            const used = placedIds.has(p.id);
            const isPicked = picked?.id === p.id;
            const pointed = showMe && nextEmpty.id === p.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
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
