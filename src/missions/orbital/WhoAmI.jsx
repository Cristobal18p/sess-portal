import { useEffect, useRef, useState } from 'react';
import { useSession } from '../../context/SessionContext';
import { BODY_BY_ID, ORDINAL_WORDS, PLANETS } from '../../data/planetsData';
import SolarSystem, { angleAtTime, prefersReducedMotion, useOrbitClock } from '../../components/sims/SolarSystem';
import { BodyIcon } from '../../components/sims/BodyGlyph';
import RichText from '../../components/ui/RichText';
import SpeakButton from '../../components/ui/SpeakButton';

// Nivel 3 · ¿Quién soy? Cuatro adivinanzas: tocar el planeta que corresponde.
export default function WhoAmI({ challenge, hintLevel, finished, onProgress, onMistake, onComplete, resetHints }) {
  const { setAstro } = useSession();
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState(null);
  const [t] = useOrbitClock({ running: !finished && !prefersReducedMotion(), speed: 0.35 });
  const riddle = challenge.riddles[index];
  const praise = useRef('');

  useEffect(() => {
    const text = `${praise.current}Adivinanza ${index + 1} de ${challenge.riddles.length}: ${riddle.text}`;
    setAstro(praise.current ? 'celebrate' : 'idle', { id: praise.current ? null : riddle.id, text });
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (id) => {
    if (finished) return;
    onProgress();
    if (id !== riddle.answer) {
      setWrong(id);
      window.setTimeout(() => setWrong(null), 400);
      const body = BODY_BY_ID[id];
      onMistake(
        id === 'sun'
          ? 'Ese es el Sol: es una estrella, no un planeta. La adivinanza habla de un planeta.'
          : `${id === 'earth' ? 'Esa es la Tierra' : `Ese es ${body.name}`}, el ${ORDINAL_WORDS[body.order]} planeta desde el Sol. Pero la adivinanza dice que ${riddle.clue}.`,
      );
      return;
    }
    if (index === challenge.riddles.length - 1) {
      onComplete();
      return;
    }
    resetHints();
    praise.current = `¡Sí! Era ${BODY_BY_ID[id].name}. `;
    setIndex((i) => i + 1);
  };

  const angles = Object.fromEntries(PLANETS.map((p) => [p.id, angleAtTime(p, t)]));
  const pointer = hintLevel >= 3 && !finished ? riddle.answer : null;

  // En pantallas grandes el sistema solar ocupa todo el alto a la izquierda; la adivinanza y los botones van en una
  // columna a la derecha. Así los planetas se ven y se tocan bien también en laptop.
  return (
    <div className="flex flex-col gap-3 lg:grid lg:h-full lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="rounded-2xl bg-space p-2 lg:order-1 lg:min-h-0">
        <SolarSystem
          fill
          bodyScale={1.4}
          angles={angles}
          labels={new Set(PLANETS.map((p) => p.id))}
          pointer={pointer}
          onSelect={finished ? undefined : answer}
          ariaLabel="Toca el planeta de la adivinanza"
        />
      </div>

      <div className="flex flex-col gap-3 lg:order-2 lg:min-h-0 lg:overflow-y-auto">
        <div key={riddle.id} className="animate-pop flex flex-col gap-1 rounded-2xl border-2 border-astro/50 bg-space px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="text-2xl" aria-hidden="true">
              ❓
            </span>
            <p className="flex-1 text-sm font-bold uppercase tracking-wide text-astro">
              Adivinanza {index + 1} de {challenge.riddles.length}
            </p>
            {!finished && <SpeakButton text={riddle.text} size="sm" />}
          </div>
          <p className="text-lg font-extrabold leading-snug">{finished ? '¡Adivinaste las 4!' : <RichText text={riddle.text} />}</p>
        </div>

        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2" aria-label="O elige aquí">
          {PLANETS.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => answer(p.id)}
                disabled={finished}
                className={`flex w-full items-center gap-2 rounded-2xl border-2 bg-space px-3 py-2 font-bold transition hover:border-control ${
                  wrong === p.id ? 'animate-wrong border-alert' : pointer === p.id ? 'animate-ring border-astro' : 'border-edge'
                }`}
              >
                <BodyIcon body={p} size={26} /> {p.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
