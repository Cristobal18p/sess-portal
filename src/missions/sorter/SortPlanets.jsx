import { useMemo, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { ASTRO } from '../../data/astroLines';
import { GROUPS, PLANETS } from '../../data/planetsData';
import { BodyIcon } from '../../components/sims/BodyGlyph';
import HandDemo, { useHandDemo } from '../../components/sims/HandDemo';

// Nivel 1 · Clasifica los 8: tocar un planeta y luego su cápsula (rocosos o gigantes de gas).
function shuffled(list) {
  const copy = [...list];
  do {
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
  } while (copy.slice(0, 4).every((p) => p.type === copy[0].type));
  return copy;
}

export default function SortPlanets({ challenge, hintLevel, finished, onProgress, onMistake, onComplete }) {
  const { setAstro } = useSession();
  const tray = useMemo(() => shuffled(PLANETS), []);
  const [placed, setPlaced] = useState({ rocky: [], giant: [] });
  const [picked, setPicked] = useState(null);
  const [wrong, setWrong] = useState(null); // id del planeta que tembló
  const boxRef = useRef(null);
  const demo = useHandDemo('sorter-classify');

  const placedIds = new Set([...placed.rocky, ...placed.giant].map((p) => p.id));
  const nextUnplaced = tray.find((p) => !placedIds.has(p.id));
  const showMe = hintLevel >= 3 && !finished && nextUnplaced;

  const pick = (planet) => {
    if (finished || placedIds.has(planet.id)) return;
    setPicked(planet);
  };

  const drop = (groupId) => {
    if (finished) return;
    if (!picked) {
      setAstro('hint', 'Primero toca un planeta de abajo.');
      return;
    }
    onProgress();
    if (picked.type !== groupId) {
      setWrong(picked.id);
      window.setTimeout(() => setWrong(null), 450);
      setPicked(null);
      onMistake(`${challenge.hintOnFail[picked.id]} Por eso no va con los ${GROUPS[groupId].name.toLowerCase()}.`);
      return;
    }
    const next = { ...placed, [groupId]: [...placed[groupId], picked] };
    setPlaced(next);
    setPicked(null);
    if (next.rocky.length + next.giant.length === PLANETS.length) onComplete();
    else setAstro('idle', ASTRO.goodMove);
  };

  return (
    <div ref={boxRef} className="relative flex flex-col gap-3 lg:min-h-full">
      <HandDemo
        containerRef={boxRef}
        targets={['[data-demo="chip-mercury"]', '[data-demo="cap-rocky"]']}
        playing={demo.playing && !finished}
        onDone={demo.done}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:flex-1">
        {Object.values(GROUPS).map((g) => {
          const items = placed[g.id];
          const target = showMe && nextUnplaced.type === g.id;
          return (
            <button
              key={g.id}
              type="button"
              data-demo={`cap-${g.id}`}
              onClick={() => drop(g.id)}
              disabled={finished}
              aria-label={`Cápsula ${g.name}: ${items.length} de 4`}
              className={`relative flex min-h-40 flex-col items-center justify-center gap-3 rounded-[2rem] border-4 p-2.5 transition sm:p-4 ${
                target ? 'animate-ring' : ''
              } ${picked ? 'bg-space hover:brightness-125' : 'bg-space/70'}`}
              style={{ borderColor: picked || target ? g.color : '#334155' }}
            >
              {target && (
                <span className="svg-bounce absolute -top-2 text-4xl" aria-hidden="true">
                  👇
                </span>
              )}
              <span className="text-2xl font-black" style={{ color: g.color }}>
                <span aria-hidden="true">{g.icon}</span> {g.name}
              </span>
              <span className="grid w-full max-w-sm grid-cols-4 gap-1.5 sm:gap-3">
                {[0, 1, 2, 3].map((i) => {
                  const p = items[i];
                  return (
                    <span
                      key={i}
                      className={`flex aspect-square w-full flex-col items-center justify-center rounded-full border-2 ${
                        p ? 'animate-pop border-transparent bg-card' : 'border-dashed border-edge'
                      }`}
                    >
                      {p && (
                        <>
                          <BodyIcon body={p} size={36} />
                          <span className="text-[11px] font-bold leading-tight">{p.name}</span>
                        </>
                      )}
                    </span>
                  );
                })}
              </span>
            </button>
          );
        })}
      </div>

      <div>
        <div className="mb-1.5 flex items-center gap-3">
          <p className="font-bold text-ink-soft">{picked ? `Elegiste ${picked.name}. Ahora toca su cápsula.` : 'Toca un planeta:'}</p>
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
            const pointed = showMe && nextUnplaced.id === p.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  data-demo={`chip-${p.id}`}
                  onClick={() => pick(p)}
                  disabled={used || finished}
                  aria-pressed={isPicked}
                  className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-1.5 font-extrabold transition ${
                    wrong === p.id
                      ? 'animate-wrong border-alert'
                      : isPicked
                        ? 'border-control bg-control/15'
                        : pointed
                          ? 'animate-ring border-astro'
                          : 'border-edge bg-space hover:border-ink-soft'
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
