import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Star } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { MISSION_IDS, MISSION_STEPS, STOP_BY_ID } from '../data/routeData';
import { ASTRO } from '../data/astroLines';
import { MISSION_VIEWS } from '../missions';
import ProtectedRoute from '../components/routing/ProtectedRoute';
import AstroGuide from '../components/astro/AstroGuide';
import AstroPopup from '../components/astro/AstroPopup';
import StepPath from '../components/mission/StepPath';
import AstroAvatar from '../components/astro/AstroAvatar';
import MissionLaunch from '../components/mission/MissionLaunch';
import MissionChallenges from '../components/mission/MissionChallenges';
import MissionClosing from '../components/mission/MissionClosing';
import Loading from '../components/ui/Loading';

export default function Mission() {
  const { missionId } = useParams();
  if (!MISSION_IDS.includes(missionId)) return <Navigate to="/mapa" replace />;
  return (
    <ProtectedRoute stopId={missionId}>
      <MissionShell key={missionId} missionId={missionId} />
    </ProtectedRoute>
  );
}

function MissionShell({ missionId }) {
  const { progress, dispatch, setAstro, teacherMode } = useSession();
  const mission = progress.missions[missionId];
  const stop = STOP_BY_ID[missionId];
  const views = MISSION_VIEWS[missionId];
  // Al volver desde el examen se puede abrir un paso concreto (Explora o Retos) con un mensaje de Astro
  const location = useLocation();
  const navigate = useNavigate();
  const sent = location.state;
  const [active, setActive] = useState(() => {
    const open = sent?.openStep;
    if (open && (teacherMode || mission.completed || open <= mission.step)) return open;
    return mission.completed ? 4 : mission.step;
  });
  const step = MISSION_STEPS[active - 1];

  useEffect(() => {
    if (!views) setAstro('idle', ASTRO.missionSoon);
  }, [views, setAstro]);

  // Mensaje de repaso que llega desde el examen. El paso se carga aparte (lazy) y al montarse escribe su propio
  // saludo de Astro, así que el repaso se aplica desde <AfterStep>, que se monta justo después del paso.
  const reviewLine = useRef(sent?.astroLine ?? null);
  const applyReview = useCallback(() => {
    if (!reviewLine.current) return;
    setAstro('idle', reviewLine.current);
    reviewLine.current = null;
    navigate(location.pathname + location.search, { replace: true, state: null });
  }, [setAstro, navigate, location.pathname, location.search]);

  const selectStep = (number, open) => {
    if (!open) {
      setAstro('alert', ASTRO.stepLocked);
      return;
    }
    setActive(number);
  };

  // Lo usan las vistas de cada paso para avanzar
  const goNext = () => {
    const next = Math.min(active + 1, 4);
    dispatch({ type: 'REACH_STEP', missionId, step: next });
    setActive(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const StepView = views ? stepComponent(step.key, views) : null;

  return (
    <div className="flex flex-col gap-3 lg:min-h-0 lg:flex-1">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-3 sm:gap-3">
        <Link
          to="/mapa"
          className="inline-flex items-center gap-1.5 rounded-xl bg-card px-3 py-2 font-bold text-ink-soft transition hover:bg-edge hover:text-ink"
        >
          <ArrowLeft size={18} aria-hidden="true" /> <span className="sr-only sm:not-sr-only">Mapa</span>
        </Link>
        <h1 className="flex min-w-0 flex-1 items-center gap-2 text-lg font-black leading-tight sm:flex-none sm:text-2xl">
          <span aria-hidden="true">{stop.emoji}</span>
          <span>
            <span className="block text-xs font-bold uppercase tracking-wide" style={{ color: stop.color }}>
              Misión {stop.number}
            </span>
            {stop.title}
          </span>
        </h1>
        <div className="order-last w-full lg:order-none lg:w-auto lg:min-w-0 lg:flex-1">
          <StepPath
            active={active}
            reached={mission.step}
            completed={mission.completed}
            teacherMode={teacherMode}
            onSelect={selectStep}
            color={stop.color}
          />
        </div>
        <p className="ml-auto flex gap-0.5 text-astro lg:ml-0" aria-label={`${mission.stars} de 3 estrellas`}>
          {[1, 2, 3].map((n) => (
            <Star key={n} className="h-4 w-4 sm:h-[22px] sm:w-[22px]" fill={n <= mission.stars ? 'currentColor' : 'none'} aria-hidden="true" />
          ))}
        </p>
      </div>

      {!StepView?.ownGuide && (
        <div className="sticky top-16 z-20 -mx-2 bg-space/90 px-2 py-1 backdrop-blur lg:static lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          <AstroGuide compact autoSpeak withPopup />
        </div>
      )}
      {/* También en Despegue y Cierre: ahí avisa, por ejemplo, que un paso sigue cerrado */}
      <AstroPopup />

      {/* Cada paso llena el alto disponible; si la ventana es muy baja conserva 23rem y se desplaza, sin encimarse */}
      <section aria-label={`Paso ${step.number}: ${step.title}`} className="lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)] lg:grid-rows-[minmax(23rem,1fr)] lg:overflow-y-auto">
        {StepView ? (
          <Suspense fallback={<Loading />}>
            <StepView key={step.key} missionId={missionId} goNext={goNext} />
            <AfterStep onMounted={applyReview} />
          </Suspense>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-edge p-10 text-center">
            <AstroAvatar mood="hint" size={110} />
            <p className="text-2xl font-extrabold">
              {step.emoji} {step.title}
            </p>
            <p className="text-ink-soft">Esta misión está en preparación.</p>
          </div>
        )}
      </section>
    </div>
  );
}

// Despegue, Retos y Cierre son iguales en todas las misiones; Explora y los niveles son propios.
function ChallengesStep({ missionId, goNext }) {
  return <MissionChallenges missionId={missionId} goNext={goNext} levels={MISSION_VIEWS[missionId].levels} />;
}

function stepComponent(key, views) {
  if (key === 'launch') return MissionLaunch;
  if (key === 'explore') return views.Explore;
  if (key === 'challenges') return ChallengesStep;
  return MissionClosing;
}

// Se monta como hermano siguiente del paso dentro del mismo Suspense: sus efectos corren después de los del paso.
function AfterStep({ onMounted }) {
  useEffect(() => {
    onMounted();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
