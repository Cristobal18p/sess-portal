import { useState } from 'react';
import { Check } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { PLANETS, weightOn } from '../../data/planetsData';
import { BodyIcon } from '../../components/sims/BodyGlyph';

// Nivel 3 · La mochila de Astro: elegir todos los planetas donde la mochila (30 kg en la Tierra) pesa 20 kg o menos.
const inName = (p) => (p.id === 'earth' ? 'la Tierra' : p.name);

export default function Backpack({ challenge, hintLevel, finished, onProgress, onMistake, onComplete }) {
  const { setAstro } = useSession();
  const { backpack, limit } = challenge;
  const kgOn = (p) => weightOn(p.id, backpack);
  const fits = PLANETS.filter((p) => kgOn(p) <= limit);
  const [chosen, setChosen] = useState(() => new Set());
  const [measured, setMeasured] = useState(() => new Set()); // planetas ya comprobados: muestran cuánto pesa la mochila allí

  const toggle = (id) => {
    if (finished) return;
    setChosen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const check = () => {
    if (finished) return;
    if (chosen.size === 0) {
      setAstro('hint', 'Primero toca los planetas donde crees que Astro puede llevar su mochila.');
      return;
    }
    onProgress();
    setMeasured((prev) => new Set([...prev, ...chosen]));
    const tooHeavy = PLANETS.find((p) => chosen.has(p.id) && kgOn(p) > limit);
    if (tooHeavy) {
      // Los que no sirven se desmarcan solos; los que sí, se quedan elegidos
      setChosen((prev) => new Set([...prev].filter((id) => kgOn(PLANETS.find((p) => p.id === id)) <= limit)));
      onMistake(`En ${inName(tooHeavy)} la mochila pesaría ${kgOn(tooHeavy)} kg: más de los ${limit} que Astro puede cargar.`);
      return;
    }
    const missing = fits.filter((p) => !chosen.has(p.id)).length;
    if (missing) {
      onMistake(`¡Vas bien! Los que elegiste sirven. Falta ${missing} más con la gravedad muy débil.`);
      return;
    }
    onComplete();
  };

  const showAnswer = hintLevel >= 3 && !finished;

  return (
    <div className="flex flex-col gap-3 lg:min-h-full">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-astro/50 bg-space px-4 py-2.5">
        <span className="text-4xl" aria-hidden="true">🎒</span>
        <p className="min-w-0 flex-1 text-lg font-extrabold leading-snug">
          En la Tierra: <span className="text-alert">{backpack} kg</span> · Astro puede cargar hasta{' '}
          <span className="text-success">{limit} kg</span>
        </p>
      </div>

      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex-1" aria-label="Planetas">
        {PLANETS.map((p) => {
          const on = chosen.has(p.id);
          const ok = kgOn(p) <= limit;
          return (
            <li key={p.id} className="flex">
              <button
                type="button"
                onClick={() => toggle(p.id)}
                disabled={finished}
                aria-pressed={on}
                className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2 font-extrabold transition lg:flex-row lg:gap-3 ${
                  finished && ok
                    ? 'border-success bg-success/10'
                    : on
                      ? 'border-control bg-control/15'
                      : showAnswer && ok
                        ? 'animate-ring border-astro bg-space'
                        : 'border-edge bg-space hover:border-ink-soft'
                }`}
              >
                <BodyIcon body={p} size={52} />
                <span className="flex flex-col items-center leading-tight lg:items-start lg:text-left">
                  <span className="flex items-center gap-1 text-xl font-black text-ink">
                    {on && <Check size={16} className="text-control" aria-hidden="true" />}
                    {p.name}
                  </span>
                  {(finished || measured.has(p.id)) && (
                    <span className={`text-base font-extrabold ${ok ? 'text-success' : 'text-ink-soft'}`}>
                      {kgOn(p)} kg{!finished && (ok ? ' · sirve' : ' · muy pesada')}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Siempre a la vista en laptop, y a la izquierda para que el aviso de Astro no lo tape */}
      <div className="flex flex-row-reverse items-center justify-end gap-4 lg:sticky lg:bottom-0 lg:bg-card lg:pt-2">
        <p className="text-ink-soft">
          Elegidos: <span className="font-black text-astro">{chosen.size}</span>
        </p>
        <button
          type="button"
          onClick={check}
          disabled={finished}
          className="inline-flex items-center gap-2 rounded-2xl bg-control px-6 py-2.5 text-lg font-black text-space hover:brightness-110 disabled:opacity-40"
        >
          <Check size={22} aria-hidden="true" /> Comprobar
        </button>
      </div>
    </div>
  );
}
