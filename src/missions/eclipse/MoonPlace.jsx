import { useEffect, useState } from 'react';
import { useSession } from '../../context/SessionContext';
import EarthMoonLab from '../../components/sims/EarthMoonLab';
import MoonPhase from '../../components/sims/MoonPhase';
import { gap, phaseAt } from '../../components/sims/lunar';
import { MoonViewer } from './Controls';

// Nivel 2 · Mueve la Luna: Astro pide una fase y hay que arrastrar la Luna hasta donde se ve así desde Panamá.
// Se comprueba al soltar: el visor muestra cómo se ve allí. Tras 2 intentos se marca el lugar.
const CLOSE = 22.5; // grados de tolerancia: lo mismo que abarca cada fase en el visor
const START = 45;

// Por qué se ve así en cada lugar
const WHY = {
  0: 'La Luna está entre el Sol y la Tierra: su mitad iluminada mira al Sol, no a nosotros.',
  90: 'Va a medio camino de la luna nueva a la llena: vemos iluminada solo la mitad derecha.',
  180: 'Está del lado opuesto al Sol: su mitad iluminada nos mira de frente.',
  270: 'Va a medio camino de la luna llena a la nueva: vemos iluminada solo la mitad izquierda.',
};
// Una idea para encontrar el lugar, sin decirlo del todo
const CLUE = {
  0: 'Busca dónde la parte iluminada no nos mira.',
  90: 'Busca a medio camino entre la luna nueva y la llena.',
  180: 'Busca dónde la parte iluminada nos mira de frente.',
  270: 'Busca a medio camino entre la luna llena y la nueva: del otro lado del cuarto creciente.',
};

export default function MoonPlace({ challenge, hintLevel, finished, onProgress, onComplete, resetHints }) {
  const { setAstro } = useSession();
  const rounds = challenge.rounds;
  const [index, setIndex] = useState(0);
  const [moon, setMoon] = useState(START);
  const [seen, setSeen] = useState(null); // ángulo donde se soltó la Luna (lo que muestra el visor)
  const [tries, setTries] = useState(0);
  const [solved, setSolved] = useState(false);
  const goal = rounds[index];
  const phase = phaseAt(goal);

  useEffect(() => {
    setAstro('idle', `Astro quiere ver: ${phase.name}. Arrastra la Luna hasta su lugar y suéltala.`);
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  const release = (a) => {
    onProgress();
    if (gap(a, goal) > CLOSE) {
      setSeen(a);
      setTries((n) => n + 1);
      setAstro('idle', `Desde aquí Astro ve: ${phaseAt(a).name}. ${CLUE[goal]}`);
      return;
    }
    setMoon(goal);
    setSeen(goal);
    setSolved(true);
    if (index === rounds.length - 1) onComplete();
    else setAstro('celebrate', `¡Sí! Aquí se ve: ${phase.name}. ${WHY[goal]}`);
  };

  const next = () => {
    resetHints();
    setSolved(false);
    setSeen(null);
    setTries(0);
    setIndex((i) => i + 1);
  };

  const still = finished || solved;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="min-w-0 rounded-2xl bg-space p-2 lg:min-h-0">
        <EarthMoonLab
          earthAngle={180}
          moonAngle={moon}
          onMoonMove={still ? undefined : setMoon}
          onMoonEnd={release}
          moonTarget={!still && (hintLevel >= 3 || tries >= 2) ? goal : null}
          pulse={still ? null : 'moon'}
          eclipses={false}
          ariaLabel="La Luna en su órbita alrededor de la Tierra"
        />
      </div>

      {/* En celular el pedido va arriba del laboratorio */}
      <div className="order-first flex flex-col gap-3 lg:order-none lg:min-h-0 lg:overflow-y-auto">
        {solved ? (
          // Al acertar, una sola tarjeta: así «Siguiente» queda siempre a la vista
          <div className="animate-pop flex flex-col gap-3 rounded-2xl border-2 border-success/50 bg-space p-3">
            <div className="flex items-center gap-3">
              <MoonPhase angle={goal} size={64} label={phase.name} className="shrink-0" />
              <p className="leading-tight">
                <span className="block text-sm font-bold text-success">¡Sí! Desde Panamá se ve:</span>
                <span className="text-xl font-extrabold">{phase.name}</span>
              </p>
            </div>
            <p className="font-bold leading-snug">
              <span className="mr-1.5 text-xs font-black uppercase tracking-wide text-astro">¿Por qué?</span>
              {WHY[goal]}
            </p>
            {!finished && index < rounds.length - 1 && (
              <button
                type="button"
                onClick={next}
                className="rounded-2xl bg-control px-5 py-2.5 text-lg font-black text-space hover:brightness-110"
              >
                Siguiente →
              </button>
            )}
          </div>
        ) : (
          <>
            <div
              key={goal}
              className="animate-pop flex items-center gap-3 rounded-2xl border-2 border-astro/50 bg-space p-3 lg:flex-col lg:text-center"
            >
              <MoonPhase angle={goal} size={84} label={phase.name} className="shrink-0" />
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-astro">
                  Pedido {index + 1} de {rounds.length}
                </p>
                <p className="text-xl font-extrabold leading-snug">
                  Lleva la Luna adonde se vea así: <span className="text-astro">{phase.name}</span>
                </p>
              </div>
            </div>
            {seen !== null ? (
              <MoonViewer angle={seen} />
            ) : (
              <p className="hidden rounded-2xl border border-dashed border-edge p-3 text-center text-ink-soft lg:block">
                Arrastra la Luna, o toca un punto de su camino.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
