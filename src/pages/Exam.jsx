import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowLeft, Lightbulb, RotateCcw } from 'lucide-react';
import { useSession, PASSING_SCORE } from '../context/SessionContext';
import { MISSION_IDS, STOP_BY_ID, TOTAL_STARS } from '../data/routeData';
import { MISSIONS } from '../data/missionsData';
import { EXAM_QUESTIONS } from '../data/finalData';
import { useExitGuard } from '../hooks/useExitGuard';
import ProtectedRoute from '../components/routing/ProtectedRoute';
import AstroAvatar from '../components/astro/AstroAvatar';
import SpeakButton from '../components/ui/SpeakButton';
import Certificate from '../components/exam/Certificate';
import Celebration from '../components/ui/Celebration';
import NextStepButton from '../components/mission/NextStepButton';
import PracticeCard from '../components/materials/PracticeCard';
import { useMaterialViewer } from '../hooks/useMaterialViewer';

export default function Exam() {
  return (
    <ProtectedRoute stopId="exam">
      <ExamShell />
    </ProtectedRoute>
  );
}

const LETTERS = ['A', 'B', 'C', 'D'];
const EXIT_TEXT = 'Si sales ahora, tendrás que empezar el examen otra vez. ¿Salir?';

const shuffle = (list) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
const newAttempt = () => EXAM_QUESTIONS.map((q) => ({ ...q, shuffled: shuffle(q.options) }));

function ExamShell() {
  const { dispatch } = useSession();
  const stop = STOP_BY_ID.exam;
  const [phase, setPhase] = useState('intro'); // intro · question · result · certificate
  const [attempt, setAttempt] = useState(newAttempt);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [answers, setAnswers] = useState([]); // true/false por pregunta
  const guard = useExitGuard(phase === 'question', EXIT_TEXT);

  const q = attempt[index];
  const score = answers.filter(Boolean).length;

  const start = () => {
    setAttempt(newAttempt());
    setIndex(0);
    setPicked(null);
    setHintOpen(false);
    setAnswers([]);
    setPhase('question');
  };

  const choose = (option) => {
    if (picked) return;
    setPicked(option);
    setAnswers((prev) => [...prev, option === q.answer]);
  };

  const next = () => {
    if (index === attempt.length - 1) {
      dispatch({ type: 'SET_EXAM_SCORE', score });
      setPhase('result');
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
    setHintOpen(false);
  };

  return (
    <div className={`mx-auto flex w-full flex-col gap-4 ${phase === 'certificate' ? 'max-w-4xl' : 'max-w-3xl'}`}>
      {guard}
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
        {phase === 'question' && (
          <p className="ml-auto font-bold text-ink-soft">
            Pregunta <span className="text-astro">{index + 1}</span> de {attempt.length}
          </p>
        )}
      </div>

      {phase === 'intro' && <Intro onStart={start} onCertificate={() => setPhase('certificate')} />}
      {phase === 'question' && (
        <Question
          q={q}
          index={index}
          total={attempt.length}
          picked={picked}
          hintOpen={hintOpen}
          onHint={() => setHintOpen(true)}
          onChoose={choose}
          onNext={next}
          color={stop.color}
        />
      )}
      {phase === 'result' && (
        <Result score={score} answers={answers} attempt={attempt} onRetry={start} onCertificate={() => setPhase('certificate')} />
      )}
      {phase === 'certificate' && <CertificateStep />}
    </div>
  );
}

function Intro({ onStart, onCertificate }) {
  // Quien ya aprobó puede volver a su certificado sin repetir el examen
  const { certificateEligible, progress } = useSession();
  const won = certificateEligible;
  return (
    <div className="animate-pop flex flex-col items-center gap-4 rounded-3xl border-2 border-edge bg-card p-8 text-center">
      <AstroAvatar mood="idle" size={120} />
      <p className="text-2xl font-black">{won ? '¡Ya tienes tu certificado de explorador!' : '¡Llegó la hora de demostrar que eres explorador!'}</p>
      {won && progress.bestExamScore !== null && (
        <p className="text-lg font-bold text-success">Tu mejor puntaje: {progress.bestExamScore} de 10</p>
      )}
      <ul className="flex flex-col gap-1 text-lg text-ink-soft">
        <li>📝 Son 10 preguntas. Necesitas {PASSING_SCORE} para ganar tu certificado.</li>
        <li>💡 Puedes pedirle una pista a Astro: no pierdes puntos.</li>
        <li>🔁 Si no lo logras, puedes intentarlo otra vez.</li>
      </ul>
      <div className="flex flex-wrap justify-center gap-3">
        {won && (
          <button type="button" onClick={onCertificate} className="rounded-2xl bg-control px-8 py-3 text-xl font-black text-space hover:brightness-110">
            🏅 Ver mi certificado
          </button>
        )}
        <button
          type="button"
          onClick={onStart}
          className={`rounded-2xl px-8 py-3 text-xl font-black ${
            won ? 'border-2 border-edge text-ink-soft hover:bg-edge' : 'bg-control text-space hover:brightness-110'
          }`}
        >
          {won ? 'Hacer el examen otra vez' : 'Empezar el examen'}
        </button>
      </div>
    </div>
  );
}

function Question({ q, index, total, picked, hintOpen, onHint, onChoose, onNext, color }) {
  const right = picked && picked === q.answer;
  const feedback = picked ? (right ? `¡Exacto! ${q.why}` : `Casi. La respuesta es «${q.answer}». ${q.why}`) : null;

  return (
    <>
      <div className="h-2.5 overflow-hidden rounded-full bg-card" aria-hidden="true">
        <div className="h-full rounded-full transition-all" style={{ width: `${((index + (picked ? 1 : 0)) / total) * 100}%`, background: color }} />
      </div>

      <article key={q.id} className="animate-pop rounded-3xl border-2 border-edge bg-card p-5">
        <div className="flex items-start gap-3">
          <p className="flex-1 text-2xl font-extrabold leading-snug">{q.question}</p>
          <SpeakButton text={`${q.question} ${q.shuffled.join('. ')}`} label="Escuchar la pregunta" />
        </div>
      </article>

      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Opciones">
        {q.shuffled.map((option, i) => {
          const isAnswer = option === q.answer;
          const isPicked = option === picked;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChoose(option)}
              disabled={Boolean(picked)}
              className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold transition disabled:cursor-default ${
                picked
                  ? isAnswer
                    ? 'border-success bg-success/15'
                    : isPicked
                      ? 'animate-wrong border-alert bg-alert/10'
                      : 'border-edge opacity-50'
                  : 'border-edge bg-space hover:border-control'
              }`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card font-black text-astro">{LETTERS[i]}</span>
              {option}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {!picked && !hintOpen && (
          <button
            type="button"
            onClick={onHint}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-astro/60 px-4 py-2 font-bold text-astro hover:bg-astro/10"
          >
            <Lightbulb size={18} aria-hidden="true" /> Pedir pista a Astro
          </button>
        )}
      </div>

      {(hintOpen || feedback) && (
        <div
          className={`animate-pop flex items-center gap-3 rounded-2xl border-2 bg-card p-3 ${
            feedback ? (right ? 'border-success/60' : 'border-alert/60') : 'border-astro/60'
          }`}
          aria-live="polite"
        >
          <AstroAvatar mood={feedback ? (right ? 'celebrate' : 'alert') : 'hint'} size={58} />
          <p className="flex-1 text-lg font-semibold leading-snug">{feedback ?? `Pista: ${q.hint}`}</p>
          <SpeakButton text={feedback ?? q.hint} label="Escuchar a Astro" />
          {picked && (
            <button type="button" onClick={onNext} className="rounded-2xl bg-control px-5 py-2.5 text-lg font-black text-space hover:brightness-110">
              {index === total - 1 ? 'Ver resultado' : 'Siguiente →'}
            </button>
          )}
        </div>
      )}
    </>
  );
}

function Result({ score, answers, attempt, onRetry, onCertificate }) {
  const navigate = useNavigate();
  const { certificateEligible, progress, totalStars, totalDiscoveries, catalogDiscoveries } = useSession();
  const passed = score >= PASSING_SCORE;

  // Misiones que conviene repasar: las de las preguntas falladas, sin repetir
  const review = useMemo(() => {
    const ids = [...new Set(attempt.filter((_, i) => !answers[i]).map((q) => q.missionRef))];
    return ids.map((id) => STOP_BY_ID[id]);
  }, [attempt, answers]);

  // A dónde puede ir después del resultado (con un botón: nada avanza solo)
  const next = (() => {
    if (passed && certificateEligible) return { to: 'tu certificado', go: onCertificate };
    if (passed) {
      // Aprobó, pero le falta algo de la ruta: la primera misión incompleta (retos o descubrimientos)
      const id = MISSION_IDS.find((m) => progress.missions[m].stars < 3 || progress.missions[m].discoveries.length < MISSIONS[m].discoveries.length);
      if (!id) return null;
      const stop = STOP_BY_ID[id];
      const needsStars = progress.missions[id].stars < 3;
      return {
        to: `la Misión ${stop.number}`,
        go: () =>
          navigate(stop.path, {
            state: {
              openStep: needsStars ? 3 : 2,
              astroLine: needsStars
                ? 'Aquí te faltan estrellas: supera los retos que quedan.'
                : 'Aquí te faltan descubrimientos: busca lo que todavía tiene «?».',
            },
          }),
      };
    }
    // No aprobó: la misión con más preguntas falladas, en el paso Explora, con la pista de la primera que falló
    const failed = attempt.filter((_, i) => !answers[i]);
    const count = (id) => failed.filter((q) => q.missionRef === id).length;
    const id = [...MISSION_IDS].sort((a, b) => count(b) - count(a))[0];
    const first = failed.find((q) => q.missionRef === id);
    const stop = STOP_BY_ID[id];
    return {
      to: `repasar la Misión ${stop.number}`,
      go: () => navigate(stop.path, { state: { openStep: 2, astroLine: `Vamos a repasar. Fíjate en esto: ${first.hint}` } }),
    };
  })();

  const missing = [];
  if (totalStars < TOTAL_STARS) missing.push(`ganar las ${TOTAL_STARS} estrellas (tienes ${totalStars})`);
  if (totalDiscoveries < catalogDiscoveries) missing.push(`hacer todos los descubrimientos (tienes ${totalDiscoveries} de ${catalogDiscoveries})`);

  return (
    <div className="flex flex-col gap-4">
      <div
        className={`animate-pop flex flex-col items-center gap-3 rounded-3xl border-2 bg-card p-6 text-center ${passed ? 'border-success/60' : 'border-alert/60'}`}
      >
        <AstroAvatar mood={passed ? 'celebrate' : 'hint'} size={110} />
        <p className="text-5xl font-black">
          <span className={passed ? 'text-success' : 'text-astro'}>{score}</span>
          <span className="text-ink-soft"> / 10</span>
        </p>
        <p className="text-2xl font-black">
          {passed ? '¡Aprobaste el examen final!' : `¡Buen intento! Necesitas ${PASSING_SCORE} para el certificado.`}
        </p>
        {progress.bestExamScore > score && <p className="text-ink-soft">Tu mejor puntaje sigue siendo {progress.bestExamScore} de 10.</p>}
      </div>

      {review.length > 0 && (
        <div className="rounded-3xl border-2 border-edge bg-card p-4">
          <p className="mb-2 text-lg font-black">{passed ? 'Para saber todavía más, repasa:' : 'Antes de intentarlo otra vez, repasa:'}</p>
          <ul className="flex flex-col gap-2">
            {review.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-2">
                <span aria-hidden="true">{s.emoji}</span>
                <span className="font-bold">
                  Misión {s.number}: {s.title}
                </span>
                <span className="text-ink-soft">· abre tu diario 📓 o vuelve a la misión</span>
                <Link to={s.path} className="ml-auto rounded-xl bg-space px-3 py-1.5 font-bold text-control hover:bg-edge">
                  Ir a la misión
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {passed && !certificateEligible && missing.length > 0 && (
        <p className="rounded-2xl border-2 border-astro/50 bg-card p-4 text-lg font-semibold">
          🏅 Para tu certificado solo te falta {missing.join(' y ')}. ¡Vuelve a las misiones!
        </p>
      )}

      {next && (
        <div className="flex justify-center">
          <NextStepButton label={`Ir a ${next.to}`} onClick={next.go} small />
        </div>
      )}
      {passed && <Celebration />}

      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className={`inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-lg font-black ${
            passed ? 'border-2 border-edge text-ink-soft hover:bg-edge' : 'bg-control text-space hover:brightness-110'
          }`}
        >
          <RotateCcw size={20} aria-hidden="true" /> Intentar de nuevo
        </button>
        <Link to="/mapa" className="rounded-2xl border-2 border-edge px-6 py-3 text-lg font-bold text-ink-soft hover:bg-edge">
          Volver al mapa
        </Link>
      </div>
    </div>
  );
}

// Después de descargar el certificado se ofrece la autoevaluación (anónima)
function CertificateStep() {
  const { progress } = useSession();
  const [saved, setSaved] = useState(false);
  const { openMaterial, viewer } = useMaterialViewer();
  const back = (
    <Link
      to="/mapa"
      className="flex items-center justify-center rounded-2xl border-2 border-edge px-6 py-3 text-lg font-bold text-ink-soft hover:bg-edge"
    >
      Volver al mapa
    </Link>
  );
  return (
    <div className="flex flex-col gap-3">
      <Certificate score={progress.bestExamScore ?? PASSING_SCORE} onSaved={() => setSaved(true)} />
      {saved ? (
        // Encuesta y "Volver al mapa" en una sola fila para que todo quepa sin desplazarse
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <PracticeCard title="¿Cómo te fue en la misión? 💬" actions={[{ id: 'self', label: 'Responder' }]} onOpen={openMaterial}>
            Cuéntanos en una encuesta corta. Es anónima: no pide tu nombre.
          </PracticeCard>
          {back}
        </div>
      ) : (
        <div className="flex justify-center">{back}</div>
      )}
      {viewer}
    </div>
  );
}
