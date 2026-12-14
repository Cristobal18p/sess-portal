import { useEffect, useState } from 'react';
import { useSession } from '../../context/SessionContext';
import { useReveal } from '../../hooks/useReveal';
import { BODY_BY_ID, periodOf } from '../../data/planetsData';
import SolarSystem, { VIEW, orbitRx, useOrbitClock } from '../../components/sims/SolarSystem';
import RichText from '../../components/ui/RichText';
import { BodyIcon } from '../../components/sims/BodyGlyph';

// Nivel 2 · ¿Quién llega primero? Predecir y comprobar con una carrera.
// La primera ronda es de práctica; desde la segunda hay que acertar.
const ROUNDS = [
  ['mercury', 'earth'],
  ['mars', 'jupiter'],
  ['venus', 'uranus'],
];
const START = 0; // todos salen desde la meta, a la derecha del Sol
const RACE_SECONDS = 3.2; // lo que dura en pantalla la vuelta del ganador

export default function PlanetRace({ challenge, hintLevel, finished, onProgress, onMistake, onComplete, resetHints }) {
  const { setAstro } = useSession();
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState('predict'); // predict | racing | result
  const [pick, setPick] = useState(null);

  const pair = ROUNDS[round].map((id) => BODY_BY_ID[id]);
  const [winner] = [...pair].sort((a, b) => periodOf(a) - periodOf(b));
  const speed = periodOf(winner) / RACE_SECONDS;
  const [t, setT] = useOrbitClock({ running: phase === 'racing', speed });

  const correct = pick === winner.id;
  const loser = pair.find((p) => p.id !== winner.id);
  const theName = (p) => (p.id === 'earth' ? 'la Tierra' : p.name);
  // Por qué ganó: está más cerca del Sol, su órbita es más corta y va más rápido
  const why = `Ganó ${theName(winner)} porque está más cerca del Sol que ${theName(loser)}: su órbita es más corta y viaja más rápido.`;

  useEffect(() => {
    if (phase !== 'racing' || t < periodOf(winner)) return;
    setT(periodOf(winner));
    setPhase('result');
    if (round === 0) {
      setAstro(correct ? 'celebrate' : 'hint', challenge.idea);
    } else if (correct) {
      setAstro('celebrate', `¡Acertaste! ${winner.name} llegó primero.`);
    } else {
      onMistake(`${why} ¡Intenta otra vez esta carrera!`);
    }
  }, [t, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setAstro('idle', `Carrera ${round + 1} de 3: ${pair[0].name} contra ${pair[1].name}. ¿Quién llega primero?`);
  }, [round]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (id) => {
    if (phase !== 'predict' || finished) return;
    onProgress();
    setPick(id);
    setT(0);
    setPhase('racing');
  };

  const retry = () => {
    setPick(null);
    setT(0);
    setPhase('predict');
    setAstro('idle', `Otra vez: ${pair[0].name} contra ${pair[1].name}. ¿Quién llega primero?`);
  };

  const next = () => {
    if (round === ROUNDS.length - 1) {
      onComplete();
      return;
    }
    resetHints();
    setRound((r) => r + 1);
    setPick(null);
    setT(0);
    setPhase('predict');
  };

  const angles = Object.fromEntries(pair.map((p) => [p.id, START + (2 * Math.PI * t) / periodOf(p)]));
  const outer = orbitRx(pair[1]);
  const showWinner = hintLevel >= 3 && phase === 'predict';
  const mustRetry = phase === 'result' && round > 0 && !correct;
  const resultRef = useReveal(phase === 'result' && !finished);

  return (
    <div className="flex flex-col gap-3 lg:h-full">
      <div className="flex justify-center gap-2" aria-label={`Carrera ${round + 1} de 3`}>
        {ROUNDS.map((r, i) => (
          <span key={r.join()} className={`h-2.5 rounded-full transition-all ${i === round ? 'w-8 bg-astro' : i < round ? 'w-2.5 bg-success' : 'w-2.5 bg-edge'}`} />
        ))}
      </div>

      <div className="rounded-2xl bg-space p-2 lg:min-h-48 lg:flex-1">
        <SolarSystem
          angles={angles}
          visible={pair.map((p) => p.id)}
          labels={new Set(pair.map((p) => p.id))}
          highlight={phase === 'result' ? new Set([winner.id]) : undefined}
          pointer={showWinner ? winner.id : null}
          zoom
          fill
          bodyScale={1.3}
          ariaLabel="Carrera de planetas"
        >
          <line x1={VIEW.cx + 60} y1={VIEW.cy} x2={VIEW.cx + outer + 30} y2={VIEW.cy} stroke="#FBBF24" strokeWidth="3" strokeDasharray="10 6" />
          <text x={VIEW.cx + outer + 34} y={VIEW.cy + 12} fontSize="34">🏁</text>
        </SolarSystem>
      </div>

      {phase === 'predict' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {pair.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => choose(p.id)}
              disabled={finished}
              className={`flex items-center justify-center gap-3 rounded-2xl border-2 bg-space px-4 py-3 text-xl font-black transition hover:border-control ${
                showWinner && p.id === winner.id ? 'animate-ring border-astro' : 'border-edge'
              }`}
            >
              <BodyIcon body={p} size={40} /> {p.name}
            </button>
          ))}
        </div>
      )}

      {phase === 'racing' && (
        <p className="text-center text-xl font-extrabold text-astro" aria-live="polite">
          ¡Corren! Tú elegiste a {BODY_BY_ID[pick].name}…
        </p>
      )}

      {phase === 'result' && !finished && (
        // Al fallar, el botón va a la izquierda: a la derecha lo taparía el aviso de Astro
        <div
          ref={resultRef}
          className={`flex flex-wrap items-center gap-3 rounded-2xl border-2 border-edge bg-space px-4 py-3 ${mustRetry ? 'flex-row-reverse justify-end' : 'justify-between'}`}
        >
          <div className={mustRetry ? 'min-w-0 basis-full sm:basis-auto' : 'min-w-0 flex-1 basis-full sm:basis-0'}>
            <p className={`text-lg font-extrabold ${correct ? 'text-success' : round > 0 ? 'text-alert' : ''}`}>
              🏁 Ganó {winner.name}. {correct ? '¡Lo predijiste!' : `Tú elegiste a ${theName(BODY_BY_ID[pick])}.`}
            </p>
            {(correct || round === 0) && (
              <p className="font-bold leading-snug">
                <span className="mr-1.5 text-xs font-black uppercase tracking-wide text-astro">¿Por qué?</span>
                {why}
              </p>
            )}
            {round === 0 && <p className="mt-1 font-extrabold text-astro">💡 <RichText text={challenge.idea.text} /></p>}
          </div>
          {mustRetry ? (
            <button type="button" onClick={retry} className="rounded-2xl bg-control px-5 py-3 font-extrabold text-space hover:brightness-110">
              Correr otra vez
            </button>
          ) : (
            <button type="button" onClick={next} className="rounded-2xl bg-control px-5 py-3 font-extrabold text-space hover:brightness-110">
              {round === ROUNDS.length - 1 ? 'Terminar' : 'Siguiente carrera →'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
