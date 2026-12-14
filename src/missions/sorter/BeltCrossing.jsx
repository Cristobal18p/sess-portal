import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { useReveal } from '../../hooks/useReveal';
import { BODY_BY_ID } from '../../data/planetsData';
import PlanetRow, { BELT, ROW_POS, ROW_VIEW, ROW_Y } from '../../components/sims/PlanetRow';
import { prefersReducedMotion } from '../../components/sims/SolarSystem';

// Nivel 2 · ¿Cruzará el cinturón? Predecir si una nave atraviesa el cinturón de asteroides y comprobarlo.
const FLY_MS = 1900;
const named = (id) => (id === 'earth' ? 'la Tierra' : BODY_BY_ID[id].name);
const crosses = ({ from, to }) => {
  const [a, b] = [ROW_POS[from].x, ROW_POS[to].x].sort((m, n) => m - n);
  return a < BELT.cx && b > BELT.cx;
};
const side = (id) => (ROW_POS[id].x < BELT.cx ? 'antes' : 'después');
const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// Por qué cruza o no: dónde queda cada planeta respecto al cinturón
function whyOf(trip) {
  const a = named(trip.from);
  const b = named(trip.to);
  if (crosses(trip)) {
    return `${cap(a)} está ${side(trip.from)} del cinturón y ${b} está ${side(trip.to)}: para llegar, la nave tiene que cruzarlo.`;
  }
  const where = side(trip.from) === 'antes' ? 'antes del cinturón, del lado del Sol' : 'después del cinturón';
  return `${cap(a)} y ${b} están los dos ${where}: la nave no tiene que cruzarlo.`;
}

function Ship({ x, y, angle }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M -26 0 Q -36 -6 -44 0 Q -36 6 -26 0" fill="#FB923C" opacity="0.9" />
      <path d="M -24 -9 L 14 -9 Q 30 0 14 9 L -24 9 Z" fill="#F1F5F9" />
      <path d="M 14 -9 Q 30 0 14 9 Z" fill="#F97316" />
      <circle cx="0" cy="0" r="5" fill="#38BDF8" stroke="#475569" strokeWidth="2" />
      <path d="M -22 -9 L -30 -18 L -12 -9 Z M -22 9 L -30 18 L -12 9 Z" fill="#F97316" />
    </g>
  );
}

export default function BeltCrossing({ challenge, hintLevel, finished, onProgress, onMistake, onComplete, resetHints }) {
  const { setAstro } = useSession();
  const trips = challenge.trips;
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState('predict'); // predict | flying | result
  const [guess, setGuess] = useState(null);
  const [p, setP] = useState(0);
  const raf = useRef(0);

  const trip = trips[index];
  const answer = crosses(trip);
  const right = guess === answer;
  const resultRef = useReveal(phase === 'result' && !finished);

  useEffect(() => {
    setAstro('idle', `Viaje ${index + 1} de ${trips.length}: de ${named(trip.from)} a ${named(trip.to)}. ¿Cruzará el cinturón?`);
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const rowRef = useRef(null);

  const fly = (value) => {
    if (phase !== 'predict' || finished) return;
    onProgress();
    setGuess(value);
    setPhase('flying');
    const start = performance.now();
    const ms = prefersReducedMotion() ? 200 : FLY_MS;
    const step = (now) => {
      const k = Math.min(1, (now - start) / ms);
      setP(k);
      if (k < 1) raf.current = requestAnimationFrame(step);
      else land(value);
    };
    raf.current = requestAnimationFrame(step);
  };

  const land = (value) => {
    setPhase('result');
    if (value !== answer) {
      onMistake(`${whyOf(trip)} ¡Prueba otra vez este viaje!`);
      return;
    }
    if (index === trips.length - 1) onComplete();
    else setAstro('celebrate', `¡Correcto! ${whyOf(trip)}`);
  };

  const again = () => {
    setGuess(null);
    setP(0);
    setPhase('predict');
    setAstro('idle', `Otra vez: de ${named(trip.from)} a ${named(trip.to)}. ¿Cruzará el cinturón?`);
  };

  const nextTrip = () => {
    resetHints();
    setGuess(null);
    setP(0);
    setPhase('predict');
    setIndex((i) => i + 1);
  };

  // Recorrido de la nave: un arco por encima de la fila
  const a = ROW_POS[trip.from];
  const b = ROW_POS[trip.to];
  const y0 = ROW_Y - a.r - 34;
  const y1 = ROW_Y - b.r - 34;
  const lift = 70;
  const at = (k) => ({ x: a.x + (b.x - a.x) * k, y: y0 + (y1 - y0) * k - Math.sin(Math.PI * k) * lift });
  const pos = at(p);

  // En celular la fila no cabe completa: la vista sigue a la nave durante el viaje
  useEffect(() => {
    const el = rowRef.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (pos.x / ROW_VIEW.w) * el.scrollWidth - el.clientWidth / 2;
  }, [pos.x]);
  const ahead = at(Math.min(1, p + 0.02));
  const angle = (Math.atan2(ahead.y - pos.y, ahead.x - pos.x) * 180) / Math.PI;
  const trail = Array.from({ length: 24 }, (_, i) => at((i / 23) * p));
  const inBelt = phase !== 'predict' && answer && Math.abs(pos.x - BELT.cx) < 60;
  const pointAt = hintLevel >= 3 && phase === 'predict' && !finished ? answer : null;

  const choice = (value, label) => (
    <button
      type="button"
      onClick={() => fly(value)}
      disabled={phase !== 'predict' || finished}
      className={`min-w-24 rounded-2xl border-2 px-5 py-3 text-2xl font-black transition disabled:opacity-60 ${
        guess === value
          ? 'border-control bg-control/15 text-control'
          : pointAt === value
            ? 'animate-ring border-astro bg-space'
            : 'border-edge bg-space hover:border-control'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col gap-3 lg:h-full">
      <div key={trip.id} className="animate-pop flex flex-wrap items-center gap-3 rounded-2xl border-2 border-astro/50 bg-space px-4 py-2.5">
        <span className="text-3xl" aria-hidden="true">🚀</span>
        <div className="min-w-40 flex-1">
          <p className="text-sm font-bold uppercase tracking-wide text-astro">
            Viaje {index + 1} de {trips.length}
          </p>
          <p className="text-xl font-extrabold leading-snug">
            De {named(trip.from)} a {named(trip.to)}. ¿Cruzará el cinturón de asteroides?
          </p>
        </div>
        <div className="flex items-center gap-2" role="group" aria-label="Tu predicción">
          {choice(true, 'Sí')}
          {choice(false, 'No')}
        </div>
      </div>

      <div ref={rowRef} className="overflow-x-auto rounded-2xl bg-space p-2 sm:overflow-visible lg:min-h-48 lg:flex-1">
        <PlanetRow
          fill
          highlight={new Set([trip.from, trip.to])}
          dimmed={new Set(Object.keys(ROW_POS).filter((id) => id !== trip.from && id !== trip.to))}
          ariaLabel={`La nave viaja de ${named(trip.from)} a ${named(trip.to)}`}
        >
          {trail.map((t, i) => (
            <circle key={i} cx={t.x} cy={t.y} r="2.2" fill="#FBBF24" opacity={0.25 + (i / trail.length) * 0.6} />
          ))}
          {inBelt && (
            <text x={BELT.cx} y={ROW_Y + 128} textAnchor="middle" fontSize="20" fontWeight="900" fill="#FBBF24" paintOrder="stroke" stroke="#0F172A" strokeWidth="5">
              ¡Cruzando el cinturón!
            </text>
          )}
          <Ship x={pos.x} y={pos.y} angle={b.x < a.x && p === 0 ? 180 : angle} />
        </PlanetRow>
      </div>

      {phase === 'result' && !finished && (
        // Al fallar, el botón va a la izquierda: a la derecha lo taparía el aviso de Astro
        <div
          ref={resultRef}
          className={`animate-pop flex flex-wrap items-center gap-3 rounded-2xl border-2 border-edge bg-space px-4 py-2.5 ${right ? 'justify-between' : 'flex-row-reverse justify-end'}`}
        >
          <div className={right ? 'min-w-0 flex-1 basis-full sm:basis-0' : 'min-w-0 basis-full sm:basis-auto'}>
            <p className={`text-lg font-extrabold ${right ? 'text-success' : 'text-alert'}`}>
              {right ? '¡Bien predicho!' : 'Casi.'} La nave {answer ? 'sí' : 'no'} cruzó el cinturón.
            </p>
            {right && (
              <p className="font-bold leading-snug">
                <span className="mr-1.5 text-xs font-black uppercase tracking-wide text-astro">¿Por qué?</span>
                {whyOf(trip)}
              </p>
            )}
          </div>
          {right ? (
            <button
              type="button"
              onClick={nextTrip}
              className="rounded-2xl bg-control px-5 py-2.5 text-lg font-black text-space hover:brightness-110"
            >
              Siguiente viaje →
            </button>
          ) : (
            <button
              type="button"
              onClick={again}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-control px-4 py-2 font-black text-control hover:bg-control/10"
            >
              <RotateCcw size={18} aria-hidden="true" /> Otra vez
            </button>
          )}
        </div>
      )}
    </div>
  );
}
