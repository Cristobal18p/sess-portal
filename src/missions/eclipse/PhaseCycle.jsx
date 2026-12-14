import { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HelpCircle } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { ASTRO } from '../../data/astroLines';
import MoonPhase from '../../components/sims/MoonPhase';
import { MAIN_PHASES } from '../../components/sims/lunar';
import HandDemo, { useHandDemo } from '../../components/sims/HandDemo';

// Nivel 3 · El ciclo de la Luna: la luna nueva ya está en la casilla 1; ordenar las otras 3 fases.
// Cada fase se arrastra a su casilla (mouse o dedo); también sirve tocar la fase y luego la casilla.
const [FIRST, ...REST] = MAIN_PHASES; // nueva · cuarto creciente · llena · cuarto menguante

function shuffled(list) {
  const copy = [...list];
  do {
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
  } while (copy.every((p, i) => p.id === list[i].id));
  return copy;
}

export default function PhaseCycle({ challenge, hintLevel, finished, onProgress, onMistake, onComplete }) {
  const { setAstro } = useSession();
  const tray = useMemo(() => shuffled(REST), []);
  const [placed, setPlaced] = useState({ 1: FIRST }); // casilla -> fase
  const [picked, setPicked] = useState(null);
  const [wrongSlot, setWrongSlot] = useState(null);
  const boxRef = useRef(null);
  const demo = useHandDemo('eclipse-drag-cycle');
  const [ghost, setGhost] = useState(null); // fase que se está arrastrando: { phase, x, y, over }
  const drag = useRef(null);
  const justDragged = useRef(false);

  const placedIds = new Set(Object.values(placed).map((p) => p.id));
  const nextEmpty = [2, 3, 4].find((n) => !placed[n]);
  const showMe = hintLevel >= 3 && !finished && nextEmpty;

  const drop = (slot, phase = picked) => {
    if (finished || placed[slot]) return;
    if (!phase) {
      setAstro('hint', 'Primero toca una fase de abajo.');
      return;
    }
    onProgress();
    if (MAIN_PHASES[slot - 1].id !== phase.id) {
      setWrongSlot(slot);
      window.setTimeout(() => setWrongSlot(null), 450);
      setPicked(null);
      onMistake(`${phase.name} no va en la casilla ${slot}. ${challenge.slotRules[slot]}`);
      return;
    }
    const next = { ...placed, [slot]: phase };
    setPlaced(next);
    setPicked(null);
    if (Object.keys(next).length === MAIN_PHASES.length) onComplete();
    else setAstro('idle', ASTRO.goodMove);
  };

  // Arrastrar una fase hasta una casilla
  const slotAt = (e) => Number(document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-slot]')?.dataset.slot) || null;
  const dragProps = (p) => ({
    onPointerDown: (e) => {
      justDragged.current = false;
      if (e.button > 0 || finished || placedIds.has(p.id)) return;
      if (demo.playing) demo.done();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      drag.current = { x: e.clientX, y: e.clientY, moved: false };
    },
    onPointerMove: (e) => {
      const d = drag.current;
      if (!d || (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6)) return;
      d.moved = true;
      setGhost({ phase: p, x: e.clientX, y: e.clientY, over: slotAt(e) });
    },
    onPointerUp: (e) => {
      const moved = drag.current?.moved;
      drag.current = null;
      setGhost(null);
      if (!moved) return;
      justDragged.current = true; // el clic que sigue al arrastre no cuenta como "elegir"
      const slot = slotAt(e);
      if (slot) drop(slot, p);
    },
    onPointerCancel: () => {
      drag.current = null;
      setGhost(null);
    },
  });

  return (
    <div ref={boxRef} className="relative flex flex-col gap-3 lg:min-h-full">
      <HandDemo
        containerRef={boxRef}
        targets={[`[data-demo="phase-${REST[0].id}"]`, '[data-demo="slot-2"]']}
        playing={demo.playing && !finished}
        onDone={demo.done}
        drag
      />
      {ghost &&
        createPortal(
          <div
            className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 drop-shadow-2xl"
            style={{ left: ghost.x, top: ghost.y }}
            aria-hidden="true"
          >
            <MoonPhase angle={ghost.phase.angle} size={84} />
          </div>,
          document.body,
        )}

      <ol className="grid grid-cols-2 gap-3 rounded-2xl bg-space p-3 sm:grid-cols-4 lg:flex-1" aria-label="Ciclo de la Luna">
        {[1, 2, 3, 4].map((slot) => {
          const p = placed[slot];
          const glow = (showMe && nextEmpty === slot) || wrongSlot === slot;
          return (
            <li key={slot} className="relative flex">
              <button
                type="button"
                data-slot={slot}
                data-demo={`slot-${slot}`}
                onClick={() => drop(slot)}
                disabled={finished || Boolean(p)}
                aria-label={p ? `Casilla ${slot}: ${p.name}` : `Casilla ${slot}, vacía`}
                className={`flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 transition ${
                  wrongSlot === slot
                    ? 'animate-wrong border-alert'
                    : glow
                      ? 'animate-ring border-astro'
                      : p
                        ? 'border-transparent bg-card'
                        : ghost?.over === slot
                          ? 'border-control bg-control/20'
                          : picked || ghost
                            ? 'border-dashed border-control bg-control/5 hover:bg-control/10'
                            : 'border-dashed border-edge'
                }`}
              >
                <span className="text-sm font-black text-ink-soft">{slot}</span>
                {p ? (
                  <span className="animate-pop flex flex-col items-center gap-1">
                    <MoonPhase angle={p.angle} size={84} label={p.name} />
                    <span className="font-extrabold">{p.name}</span>
                  </span>
                ) : (
                  <span className="flex h-[84px] w-[84px] items-center justify-center rounded-full border-2 border-dashed border-edge text-2xl text-ink-soft">
                    ?
                  </span>
                )}
                <span className="text-center text-sm font-bold leading-tight text-ink-soft">{challenge.slotClues[slot]}</span>
              </button>
              {slot < 4 && (
                <span className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-xl text-astro sm:block" aria-hidden="true">
                  →
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <p className="-mt-1 text-center text-sm font-bold text-ink-soft">
        Después del 4 la Luna vuelve a la luna nueva y el ciclo empieza otra vez 🔄 (tarda casi un mes).
      </p>

      <div>
        <div className="mb-1.5 flex items-center gap-3">
          <p className="font-bold text-ink-soft">{picked ? `Elegiste ${picked.name}. Ahora toca su casilla.` : 'Arrastra cada fase a su casilla:'}</p>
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
            const pointed = showMe && MAIN_PHASES[nextEmpty - 1].id === p.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  data-demo={`phase-${p.id}`}
                  {...dragProps(p)}
                  onClick={() => {
                    if (justDragged.current) {
                      justDragged.current = false;
                      return;
                    }
                    if (!used && !finished) setPicked(p);
                  }}
                  disabled={used || finished}
                  aria-pressed={isPicked}
                  className={`flex touch-none select-none items-center gap-2 rounded-2xl border-2 px-3 py-1.5 font-extrabold transition ${
                    used || finished ? '' : 'cursor-grab active:cursor-grabbing'
                  } ${
                    isPicked
                      ? 'border-control bg-control/15'
                      : pointed
                        ? 'animate-ring border-astro'
                        : 'border-edge bg-space hover:border-ink-soft'
                  } ${used ? 'opacity-25' : ''}`}
                >
                  <MoonPhase angle={p.angle} size={44} label={p.name} /> {p.name}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
