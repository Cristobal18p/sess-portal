import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { ASTRO } from '../../data/astroLines';
import { BODY_BY_ID } from '../../data/planetsData';
import { BodyIcon } from '../../components/sims/BodyGlyph';

// Reto de "tocar en orden" (niveles 1 y 2 de la Misión 4).
// - order: ids de los planetas en el orden correcto
// - facts: explicación de cada planeta (se usa cuando se toca uno que aún no toca)
// - notYet: qué agregar al error (por qué ese planeta va después)
// - tag(id): dato que se muestra cuando el planeta ya está en su casilla
// - from / to: rótulos de los extremos de la fila
function shuffled(list) {
  const copy = [...list];
  do {
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
  } while (copy.every((id, i) => id === list[i]));
  return copy;
}

export default function OrderTap({ order, facts, notYet, tag, from, to, hintLevel, finished, onProgress, onMistake, onComplete }) {
  const { setAstro } = useSession();
  const tray = useMemo(() => shuffled(order), [order]);
  const [placed, setPlaced] = useState([]);
  const [wrong, setWrong] = useState(null);
  const [clues, setClues] = useState([]); // planetas que ya se intentaron: muestran su dato para comparar
  const expected = order[placed.length];

  const tap = (id) => {
    if (finished || placed.includes(id)) return;
    onProgress();
    if (id !== expected) {
      setWrong(id);
      setClues((c) => (c.includes(id) ? c : [...c, id]));
      window.setTimeout(() => setWrong(null), 450);
      onMistake(`${facts[id]} ${notYet}`);
      return;
    }
    const next = [...placed, id];
    setPlaced(next);
    if (next.length === order.length) onComplete();
    else setAstro('idle', ASTRO.goodMove);
  };

  const pointAt = hintLevel >= 3 && !finished ? expected : null;

  return (
    <div className="flex flex-col gap-4 lg:min-h-full">
      <div className="rounded-2xl bg-space p-3 lg:flex-1">
        <div className="mb-2 flex justify-between text-sm font-black uppercase tracking-wide text-astro">
          <span>← {from}</span>
          <span>{to} →</span>
        </div>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Tu orden">
          {order.map((_, slot) => {
            const id = placed[slot];
            const body = id && BODY_BY_ID[id];
            return (
              <li
                key={slot}
                className={`flex min-h-40 flex-col items-center justify-start gap-1 rounded-2xl border-2 p-2 ${
                  body ? 'border-transparent bg-card' : slot === placed.length ? 'border-dashed border-control' : 'border-dashed border-edge'
                }`}
              >
                <span className="text-base font-black text-ink-soft">{slot + 1}</span>
                {body ? (
                  <span className="animate-pop flex flex-col items-center gap-1.5 text-center">
                    <BodyIcon body={body} size={80} />
                    <span className="text-2xl font-black text-ink">{body.name}</span>
                    <span className="rounded-lg bg-space px-2 py-0.5 text-base font-extrabold leading-snug text-astro">{tag(id)}</span>
                  </span>
                ) : (
                  <span className="mt-2 flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-edge text-2xl text-ink-soft">
                    ?
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <div>
        <p className="mb-1.5 font-bold text-ink-soft">Toca el que sigue:</p>
        <ul className="flex flex-wrap gap-2">
          {tray.map((id) => {
            const body = BODY_BY_ID[id];
            const used = placed.includes(id);
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => tap(id)}
                  disabled={used || finished}
                  className={`flex items-center gap-2 rounded-2xl border-2 px-4 py-2 text-xl font-black text-ink transition ${
                    used
                      ? 'border-success/40 bg-success/10 opacity-60'
                      : wrong === id
                        ? 'animate-wrong border-alert'
                        : pointAt === id
                          ? 'animate-ring border-astro'
                          : 'border-edge bg-space hover:border-control'
                  }`}
                >
                  <BodyIcon body={body} size={44} />
                  <span className="text-left leading-tight">
                    {body.name}
                    {clues.includes(id) && !used && <span className="block text-sm font-bold text-astro">{tag(id)}</span>}
                  </span>
                  {used && <Check size={20} className="text-success" aria-label="ya ubicado" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
