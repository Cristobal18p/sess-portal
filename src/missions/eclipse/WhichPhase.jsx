import { useEffect, useState } from 'react';
import { useSession } from '../../context/SessionContext';
import EarthMoonLab from '../../components/sims/EarthMoonLab';
import MoonPhase from '../../components/sims/MoonPhase';
import { MAIN_PHASES, phaseAt } from '../../components/sims/lunar';
import { MoonViewer } from './Controls';

// Nivel 2 · ¿Qué verá Astro?: la Luna está en un lugar de su órbita; elegir cómo se verá desde Panamá.
// La explicación de cada error describe dónde está la Luna y qué parte iluminada mira a la Tierra.
const WHY = {
  0: 'La Luna está entre el Sol y la Tierra: su mitad iluminada mira al Sol, no a nosotros.',
  90: 'La Luna va a medio camino de la luna nueva a la llena: desde Panamá vemos iluminada solo la mitad derecha.',
  180: 'La Luna está del lado opuesto al Sol: su mitad iluminada mira de frente a la Tierra.',
  270: 'La Luna va a medio camino de la luna llena a la nueva: desde Panamá vemos iluminada solo la mitad izquierda.',
};

export default function WhichPhase({ challenge, hintLevel, finished, onProgress, onMistake, onComplete, resetHints }) {
  const { setAstro } = useSession();
  const rounds = challenge.rounds;
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState(null);
  const angle = rounds[index];
  const answer = phaseAt(angle).id;

  useEffect(() => {
    setAstro('idle', `Ronda ${index + 1} de ${rounds.length}: mira dónde está la Luna. ¿Cómo la verá Astro desde Panamá?`);
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (id) => {
    if (finished || solved) return;
    onProgress();
    if (id !== answer) {
      setWrong(id);
      window.setTimeout(() => setWrong(null), 450);
      onMistake(WHY[angle]);
      return;
    }
    setSolved(true);
    if (index === rounds.length - 1) onComplete();
    else setAstro('celebrate', `¡Correcto! Astro verá: ${phaseAt(angle).name}.`);
  };

  const next = () => {
    resetHints();
    setSolved(false);
    setIndex((i) => i + 1);
  };

  const pointAt = hintLevel >= 3 && !solved && !finished ? answer : null;

  return (
    <div className="grid gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="flex min-w-0 flex-col gap-2 rounded-2xl bg-space p-2 lg:min-h-0">
        <p className="px-2 pt-1 text-sm font-bold uppercase tracking-wide text-astro">
          Ronda {index + 1} de {rounds.length}
        </p>
        <div className="lg:min-h-0 lg:flex-1">
          <EarthMoonLab earthAngle={180} moonAngle={angle} eclipses={false} fill ariaLabel="Dónde está la Luna en su órbita" />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="¿Cómo se verá la Luna?">
          {MAIN_PHASES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => choose(p.id)}
              disabled={finished || solved}
              className={`flex flex-col items-center gap-1 rounded-2xl border-2 bg-space p-2 font-extrabold transition disabled:opacity-60 ${
                wrong === p.id
                  ? 'animate-wrong border-alert'
                  : solved && p.id === answer
                    ? 'border-success'
                    : pointAt === p.id
                      ? 'animate-ring border-astro'
                      : 'border-edge hover:border-control'
              }`}
            >
              <MoonPhase angle={p.angle} size={64} label={p.name} />
              <span className="leading-tight">{p.name}</span>
            </button>
          ))}
        </div>

        {solved ? (
          <div className="animate-pop flex flex-col gap-2 rounded-2xl border-2 border-success/50 bg-space p-3">
            <MoonViewer angle={angle} />
            <p className="font-bold leading-snug">
              <span className="mr-1.5 text-xs font-black uppercase tracking-wide text-astro">¿Por qué?</span>
              {WHY[angle]}
            </p>
            {!finished && (
              <button type="button" onClick={next} className="rounded-2xl bg-control px-5 py-2.5 text-lg font-black text-space hover:brightness-110">
                Siguiente ronda →
              </button>
            )}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-edge p-3 text-center text-ink-soft">
            Elige una fase. Después lo comprobarás en el visor.
          </p>
        )}
      </div>
    </div>
  );
}
