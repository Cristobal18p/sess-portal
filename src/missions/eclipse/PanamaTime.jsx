import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import EarthMoonLab from '../../components/sims/EarthMoonLab';
import { hourText, isDay, norm } from '../../components/sims/lunar';
import { EarthControls } from './Controls';

// Nivel 1 · Hora en Panamá: girar la Tierra hasta el mediodía y luego hasta la medianoche.
const when = (a) => {
  const t = hourText(a);
  return t.startsWith('las') ? `son ${t}` : `es ${t}`;
};

function whyNot(goal, angle) {
  if (goal.angle === 0) {
    return isDay(angle)
      ? `Ya es de día en Panamá, pero ${when(angle)}. A mediodía Panamá mira directo al Sol.`
      : `Así Panamá queda del lado oscuro: allí todavía es de noche (${when(angle)}).`;
  }
  return isDay(angle)
    ? `Así Panamá queda del lado del Sol: allí es de día (${when(angle)}).`
    : `Ya es de noche en Panamá, pero ${when(angle)}. A medianoche Panamá queda justo de espaldas al Sol.`;
}

export default function PanamaTime({ challenge, hintLevel, finished, onProgress, onMistake, onComplete, resetHints }) {
  const { setAstro } = useSession();
  const goals = challenge.goals;
  const [index, setIndex] = useState(0);
  const [angle, setAngle] = useState(goals[0].start);
  const goal = goals[index];

  useEffect(() => {
    setAstro('idle', `Gira la Tierra hasta que en Panamá sea ${goal.name} y toca «¡Listo!».`);
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  const spin = (delta) => setAngle((a) => norm(a + delta));

  const check = () => {
    if (finished) return;
    onProgress();
    if (norm(angle) !== goal.angle) {
      onMistake(whyNot(goal, angle));
      return;
    }
    if (index === goals.length - 1) {
      onComplete();
      return;
    }
    resetHints();
    setAstro('celebrate', `¡Sí! A ${goal.name} Panamá mira directo al Sol.`);
    setIndex((i) => i + 1);
  };

  return (
    <div className="flex flex-col gap-3 lg:h-full">
      <div key={goal.id} className="animate-pop flex flex-wrap items-center gap-3 rounded-2xl border-2 border-astro/50 bg-space px-4 py-2.5">
        <span className="text-3xl" aria-hidden="true">{goal.angle === 0 ? '☀️' : '🌙'}</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold uppercase tracking-wide text-astro">
            Meta {index + 1} de {goals.length}
          </p>
          <p className="text-xl font-extrabold leading-snug">
            {finished ? '¡Lo lograste!' : `Haz que en Panamá sea ${goal.name}.`}
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-space p-2 lg:min-h-0 lg:flex-1">
        <EarthMoonLab
          earthAngle={angle}
          showMoon={false}
          target={hintLevel >= 3 && !finished ? goal.angle : null}
          fill
          ariaLabel={`La Tierra vista desde arriba. En Panamá ${when(angle)}.`}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <EarthControls angle={angle} onSpin={spin} disabled={finished} />
        <button
          type="button"
          onClick={check}
          disabled={finished}
          className="ml-auto inline-flex items-center gap-2 rounded-2xl bg-control px-6 py-3 text-lg font-black text-space hover:brightness-110 disabled:opacity-40"
        >
          <Check size={22} aria-hidden="true" /> ¡Listo!
        </button>
      </div>
    </div>
  );
}
