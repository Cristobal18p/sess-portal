import { useEffect, useRef, useState } from 'react';
import { useSession } from '../../context/SessionContext';
import EarthMoonLab from '../../components/sims/EarthMoonLab';
import { gap, hourText, isDay } from '../../components/sims/lunar';
import { PanamaClock } from './Controls';

// Nivel 1 · Hora en Panamá: arrastrar la Tierra hasta el mediodía y luego hasta la medianoche.
// Se comprueba solo al soltar. Si aún no es la hora, Astro dice qué hora es y hacia dónde seguir; tras 2 intentos marca el lugar.
const CLOSE = 12; // grados de tolerancia: si queda cerca, se acomoda
const when = (a) => {
  const t = hourText(a);
  return t.startsWith('las') ? `son ${t}` : `es ${t}`;
};
const DONE = { 0: 'A mediodía Panamá mira directo al Sol.', 180: 'A medianoche Panamá queda de espaldas al Sol.' };

function whereNow(goal, angle) {
  if (goal.angle === 0) {
    return isDay(angle)
      ? `Vas bien: ya es de día y ${when(angle)}. Gira un poco más, hasta que Panamá mire directo al Sol.`
      : `Ahora ${when(angle)}. Lleva a Panamá al lado con luz.`;
  }
  return isDay(angle)
    ? `Ahora ${when(angle)}. Lleva a Panamá al lado oscuro.`
    : `Vas bien: ya es de noche y ${when(angle)}. Gira un poco más, hasta que Panamá quede justo de espaldas al Sol.`;
}

export default function PanamaTime({ challenge, hintLevel, finished, onProgress, onComplete, resetHints }) {
  const { setAstro } = useSession();
  const goals = challenge.goals;
  const [index, setIndex] = useState(0);
  const [angle, setAngle] = useState(goals[0].start);
  const [tries, setTries] = useState(0);
  const praise = useRef('');
  const goal = goals[index];

  useEffect(() => {
    setAstro(praise.current ? 'celebrate' : 'idle', `${praise.current}Arrastra la Tierra hasta que en Panamá sea ${goal.name}.`);
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  const release = (a) => {
    onProgress();
    if (gap(a, goal.angle) > CLOSE) {
      setTries((n) => n + 1);
      setAstro('idle', whereNow(goal, a));
      return;
    }
    setAngle(goal.angle);
    if (index === goals.length - 1) {
      onComplete();
      return;
    }
    resetHints();
    setTries(0);
    praise.current = `¡Sí! ${DONE[goal.angle]} Ahora: `;
    setIndex((i) => i + 1);
  };

  const showTarget = !finished && (hintLevel >= 3 || tries >= 2);

  return (
    <div className="flex flex-col gap-3 lg:h-full">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border-2 border-astro/50 bg-space px-4 py-2">
        <span className="text-3xl" aria-hidden="true">
          {goal.angle === 0 ? '☀️' : '🌙'}
        </span>
        <div key={goal.id} className="animate-pop min-w-48 flex-1">
          <p className="text-sm font-bold uppercase tracking-wide text-astro">
            Meta {index + 1} de {goals.length}
          </p>
          <p className="text-xl font-extrabold leading-snug">
            {finished ? `¡Lo lograste! ${DONE[goal.angle]}` : `Haz que en Panamá sea ${goal.name}.`}
          </p>
        </div>
        <PanamaClock angle={angle} />
      </div>

      <div className="rounded-2xl bg-space p-2 lg:min-h-64 lg:flex-1">
        <EarthMoonLab
          earthAngle={angle}
          showMoon={false}
          onEarthMove={finished ? undefined : setAngle}
          onEarthEnd={release}
          earthTarget={showTarget ? goal.angle : null}
          pulse={finished ? null : 'earth'}
          ariaLabel={`La Tierra vista desde arriba. En Panamá ${when(angle)}.`}
        />
      </div>
      {!finished && (
        <p className="text-center text-sm font-bold text-ink-soft">
          Arrastra la Tierra y suéltala. También puedes tocar el punto adonde quieres llevar a Panamá.
        </p>
      )}
    </div>
  );
}
