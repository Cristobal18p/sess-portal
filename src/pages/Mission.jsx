import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { ArrowLeft, Star } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { MISSION_IDS, MISSION_STEPS, STOP_BY_ID } from '../data/routeData';
import { ASTRO } from '../data/astroLines';
import { MISSION_VIEWS } from '../missions';
import ProtectedRoute from '../components/routing/ProtectedRoute';
import AstroGuide from '../components/astro/AstroGuide';
import StepPath from '../components/mission/StepPath';
import AstroAvatar from '../components/astro/AstroAvatar';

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
  const [active, setActive] = useState(mission.completed ? 1 : mission.step);
  const step = MISSION_STEPS[active - 1];

  useEffect(() => {
    if (!views) setAstro('idle', ASTRO.missionSoon);
  }, [views, setAstro]);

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

  const StepView = views?.[step.key];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/mapa"
          className="inline-flex items-center gap-1.5 rounded-xl bg-card px-3 py-2 font-bold text-ink-soft transition hover:bg-edge hover:text-ink"
        >
          <ArrowLeft size={18} aria-hidden="true" /> Mapa
        </Link>
        <h1 className="flex items-center gap-2 text-2xl font-black sm:text-3xl">
          <span aria-hidden="true">{stop.emoji}</span>
          <span>
            <span className="block text-sm font-bold uppercase tracking-wide" style={{ color: stop.color }}>
              Misión {stop.number}
            </span>
            {stop.title}
          </span>
        </h1>
        <p className="ml-auto flex gap-0.5 text-astro" aria-label={`${mission.stars} de 3 estrellas`}>
          {[1, 2, 3].map((n) => (
            <Star key={n} size={24} fill={n <= mission.stars ? 'currentColor' : 'none'} aria-hidden="true" />
          ))}
        </p>
      </div>

      <StepPath
        active={active}
        reached={mission.step}
        completed={mission.completed}
        teacherMode={teacherMode}
        onSelect={selectStep}
        color={stop.color}
      />

      <AstroGuide />

      <section aria-label={`Paso ${step.number}: ${step.title}`}>
        {StepView ? (
          <StepView missionId={missionId} goNext={goNext} />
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
