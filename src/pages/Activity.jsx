import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { STOP_BY_ID } from '../data/routeData';
import { MYTH_OR_FACT } from '../data/finalData';
import ProtectedRoute from '../components/routing/ProtectedRoute';
import AstroAvatar from '../components/astro/AstroAvatar';
import SpeakButton from '../components/ui/SpeakButton';
import Celebration from '../components/ui/Celebration';
import NextStepButton from '../components/mission/NextStepButton';
import PracticeCard from '../components/materials/PracticeCard';
import { useMaterialViewer } from '../hooks/useMaterialViewer';

export default function Activity() {
  return (
    <ProtectedRoute stopId="activity">
      <MythOrFact />
    </ProtectedRoute>
  );
}

const BY_ID = Object.fromEntries(MYTH_OR_FACT.map((s) => [s.id, s]));
const CHOICES = [
  { id: false, label: 'Mito', emoji: '🙅', cls: 'border-alert/60 hover:bg-alert/10' },
  { id: true, label: 'Realidad', emoji: '✅', cls: 'border-success/60 hover:bg-success/10' },
];

// Actividad integradora: el niño decide si cada afirmación es mito o realidad.
// Si falla, la afirmación vuelve al final de la lista con una pista; termina cuando todas están bien.
function MythOrFact() {
  const { dispatch } = useSession();
  const navigate = useNavigate();
  const { openMaterial, viewer } = useMaterialViewer();
  const stop = STOP_BY_ID.activity;
  const [queue, setQueue] = useState(() => MYTH_OR_FACT.map((s) => s.id));
  const [withHint, setWithHint] = useState(() => new Set()); // afirmaciones que ya se fallaron una vez
  const [answer, setAnswer] = useState(null); // { choice, right }
  const done = MYTH_OR_FACT.length - queue.length;
  const current = BY_ID[queue[0]];
  const finished = queue.length === 0;

  useEffect(() => {
    if (finished) dispatch({ type: 'COMPLETE_ACTIVITY' });
  }, [finished, dispatch]);

  const choose = (choice) => {
    if (answer) return;
    setAnswer({ choice, right: choice === current.isFact });
  };

  const next = () => {
    const [head, ...rest] = queue;
    if (answer.right) setQueue(rest);
    else {
      setQueue([...rest, head]);
      setWithHint((prev) => new Set(prev).add(head));
    }
    setAnswer(null);
  };

  const verdict = current && (current.isFact ? 'Realidad' : 'Mito');
  const line = !answer
    ? withHint.has(current?.id)
      ? `Pista: ${current.hint}`
      : '¿Mito o realidad? Piensa en lo que descubriste en las misiones.'
    : answer.right
      ? `¡Bien! Es ${verdict.toLowerCase()}. ${current.feedback}`
      : `Casi. ${current.hint} Esta afirmación volverá al final.`;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/mapa"
          className="inline-flex items-center gap-1.5 rounded-xl bg-card px-3 py-2 font-bold text-ink-soft transition hover:bg-edge hover:text-ink"
        >
          <ArrowLeft size={18} aria-hidden="true" /> Mapa
        </Link>
        <h1 className="flex items-center gap-2 text-2xl font-black">
          <span aria-hidden="true">{stop.emoji}</span> {stop.title}
        </h1>
        <p className="ml-auto font-bold text-ink-soft">
          <span className="text-astro">{done}</span> de {MYTH_OR_FACT.length} bien
        </p>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-card" aria-hidden="true">
        <div className="h-full rounded-full transition-all" style={{ width: `${(done / MYTH_OR_FACT.length) * 100}%`, background: stop.color }} />
      </div>

      {finished ? (
        <div className="animate-pop grid items-center gap-4 rounded-3xl border-2 border-success/60 bg-card p-6 text-center sm:grid-cols-[auto_minmax(0,1fr)] sm:text-left">
          <div className="flex justify-center">
            <AstroAvatar mood="celebrate" size={110} />
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-2xl font-black">¡Separaste todos los mitos de las realidades!</p>
            <p className="text-lg text-ink-soft">Ya puedes presentar el examen final. Necesitas 7 de 10 para ganar tu certificado.</p>
            <div className="flex justify-center sm:justify-start">
              <NextStepButton label="Ir al examen 📝" onClick={() => navigate('/examen')} small />
            </div>
            <Celebration />
          </div>
          <div className="sm:col-span-2">
            <PracticeCard
              title="Repasa antes del examen 📚"
              actions={[
                { id: 'infographic', label: 'Ver infografía' },
                { id: 'myth', label: 'Jugar' },
              ]}
              onOpen={openMaterial}
            >
              Dos ayudas: la infografía <strong className="text-ink">¡Mitos vs. Realidad!</strong> y el juego{' '}
              <strong className="text-ink">¿Mito o realidad?</strong>
            </PracticeCard>
          </div>
          {viewer}
        </div>
      ) : (
        <>
          <article key={`${current.id}-${done}`} className="animate-pop rounded-3xl border-2 border-edge bg-card p-6 text-center">
            <p className="mb-2 text-sm font-black uppercase tracking-wide" style={{ color: stop.color }}>
              ¿Mito o realidad?
            </p>
            <div className="flex items-center justify-center gap-3">
              <p className="text-2xl font-extrabold leading-snug sm:text-3xl">«{current.statement}»</p>
              <SpeakButton text={current.statement} label="Escuchar la afirmación" />
            </div>
          </article>

          <div className="grid grid-cols-2 gap-3" role="group" aria-label="Elige Mito o Realidad">
            {CHOICES.map((c) => {
              const picked = answer?.choice === c.id;
              const isRight = answer && c.id === current.isFact;
              return (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => choose(c.id)}
                  disabled={Boolean(answer)}
                  aria-pressed={picked}
                  className={`flex flex-col items-center gap-1 rounded-3xl border-2 bg-space py-5 text-2xl font-black transition disabled:cursor-default ${
                    answer
                      ? isRight && answer.right
                        ? 'border-success bg-success/15'
                        : picked
                          ? 'animate-wrong border-alert bg-alert/10'
                          : 'opacity-50'
                      : c.cls
                  }`}
                >
                  <span className="text-4xl" aria-hidden="true">
                    {c.emoji}
                  </span>
                  {c.label}
                </button>
              );
            })}
          </div>

          <div
            className={`flex items-center gap-3 rounded-2xl border-2 bg-card p-3 ${
              answer ? (answer.right ? 'border-success/60' : 'border-alert/60') : 'border-edge'
            }`}
            aria-live="polite"
          >
            <AstroAvatar mood={answer ? (answer.right ? 'celebrate' : 'alert') : withHint.has(current.id) ? 'hint' : 'idle'} size={60} />
            <p className="flex-1 text-lg font-semibold leading-snug">{line}</p>
            <SpeakButton text={line} label="Escuchar a Astro" />
            {answer && (
              <button type="button" onClick={next} className="rounded-2xl bg-control px-5 py-2.5 text-lg font-black text-space hover:brightness-110">
                Siguiente →
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
