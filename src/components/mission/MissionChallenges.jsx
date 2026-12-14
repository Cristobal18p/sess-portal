import { Suspense, useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Lightbulb, Lock, RotateCcw, Star } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { MISSIONS } from '../../data/missionsData';
import { ASTRO } from '../../data/astroLines';
import { useExitGuard } from '../../hooks/useExitGuard';
import NextStepButton from './NextStepButton';
import Loading from '../ui/Loading';

// Paso 3 · Retos: 3 niveles en orden. Cada nivel superado da una estrella.
// Las pistas suben de nivel: 1 y 2 son frases de Astro; la 3 señala la respuesta.
// Cada error trae una explicación (por qué no era así); Astro aparece junto al juego para darla (AstroPopup).
export default function MissionChallenges({ missionId, goNext, levels }) {
  const { progress, dispatch, setAstro, teacherMode } = useSession();
  const challenges = MISSIONS[missionId].challenges;
  const stars = progress.missions[missionId].stars;
  const [current, setCurrent] = useState(Math.min(stars + 1, challenges.length));
  const [attempt, setAttempt] = useState(0);
  const [hint, setHint] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const mistakes = useRef(0);
  const challenge = challenges[current - 1];
  const Level = levels[current - 1];

  const guard = useExitGuard(started && !finished);

  useLayoutEffect(() => {
    setHint(0);
    setStarted(false);
    setFinished(false);
    mistakes.current = 0;
    setAstro('idle', challenge.intro);
  }, [current, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  const openLevel = (level) => {
    const open = teacherMode || level <= stars + 1;
    if (!open) {
      setAstro('alert', ASTRO.levelLocked);
      return;
    }
    setCurrent(level);
    setAttempt((a) => a + 1);
  };

  const askHint = () => {
    const next = Math.min(hint + 1, challenge.hints.length);
    setHint(next);
    setAstro('hint', challenge.hints[next - 1]);
  };

  const onProgress = useCallback(() => setStarted(true), []);
  const resetHints = useCallback(() => {
    setHint(0);
    mistakes.current = 0;
  }, []);

  // text: por qué no era así. Cada 3 errores Astro, además, ofrece una pista.
  const onMistake = useCallback(
    (text) => {
      setStarted(true);
      mistakes.current += 1;
      const why = text ?? ASTRO.tryAgain.text;
      const offerHint = mistakes.current % 3 === 0 && hint < challenge.hints.length;
      const full = offerHint ? `${why} ${ASTRO.needHint.text}` : why;
      setAstro('alert', full);
    },
    [hint, challenge, setAstro],
  );

  const onComplete = useCallback(() => {
    setFinished(true);
    dispatch({ type: 'COMPLETE_LEVEL', missionId, level: current });
    setAstro('celebrate', challenge.done);
  }, [current, challenge, dispatch, missionId, setAstro]);

  const allDone = stars >= challenges.length;

  return (
    <section className="flex flex-col rounded-3xl border-2 border-edge bg-card p-3 lg:h-full" aria-label={`Nivel ${current}: ${challenge.title}`}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <ol className="grid w-full grid-cols-3 gap-1.5 sm:flex sm:w-auto sm:flex-wrap sm:gap-2" aria-label="Niveles">
          {challenges.map((c) => {
            const done = stars >= c.level;
            const open = teacherMode || c.level <= stars + 1;
            const active = c.level === current;
            return (
              <li key={c.level}>
                <button
                  type="button"
                  onClick={() => openLevel(c.level)}
                  aria-current={active ? 'step' : undefined}
                  className={`flex h-full w-full flex-col items-start gap-0.5 rounded-2xl border-2 px-2 py-1.5 text-left text-[13px] font-extrabold transition sm:flex-row sm:items-center sm:gap-2 sm:px-3 sm:text-base ${
                    active ? 'border-astro bg-space' : 'border-edge bg-space/40 hover:border-ink-soft'
                  } ${open ? '' : 'opacity-50'}`}
                >
                  <Star size={18} className="shrink-0 text-astro" fill={done ? 'currentColor' : 'none'} aria-hidden="true" />
                  <span className="leading-tight">
                    <span className="block text-[11px] uppercase tracking-wide text-ink-soft">Nivel {c.level}</span>
                    {c.title}
                  </span>
                  {!open && <Lock size={14} aria-label="cerrado" />}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          {finished ? (
            <>
              <p className="animate-pop flex items-center gap-1.5 font-extrabold text-success">
                <Star size={22} fill="currentColor" aria-hidden="true" /> ¡Nivel {current} superado!
              </p>
              <button
                type="button"
                onClick={() => setAttempt((a) => a + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl px-2 py-2 font-bold text-ink-soft hover:text-ink"
              >
                <RotateCcw size={18} aria-hidden="true" /> Otra vez
              </button>
              {current < challenges.length ? (
                <NextStepButton label={`Nivel ${current + 1}`} onClick={() => openLevel(current + 1)} small />
              ) : (
                <NextStepButton label="Ir al cierre" onClick={goNext} small />
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={askHint}
                disabled={hint >= challenge.hints.length}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-astro/60 px-4 py-2 font-extrabold text-astro transition hover:bg-astro/10 disabled:opacity-40"
              >
                <Lightbulb size={20} aria-hidden="true" /> Pista {hint}/{challenge.hints.length}
              </button>
              {allDone && current === challenges.length && <NextStepButton label="Ir al cierre" onClick={goNext} small />}
            </>
          )}
        </div>
      </div>

      <div className="lg:-m-1 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:p-1">
        <Suspense fallback={<Loading />}>
          <Level
            key={`${current}-${attempt}`}
            challenge={challenge}
            hintLevel={hint}
            finished={finished}
            onProgress={onProgress}
            onMistake={onMistake}
            onComplete={onComplete}
            resetHints={resetHints}
          />
        </Suspense>
      </div>

      {guard}
    </section>
  );
}
