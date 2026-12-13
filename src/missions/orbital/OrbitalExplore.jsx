import { useEffect, useMemo, useRef, useState } from 'react';
import { HelpCircle, Pause, Play } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { MISSIONS } from '../../data/missionsData';
import { ASTRO } from '../../data/astroLines';
import { BODY_BY_ID, ORDINAL_WORDS, PLANETS } from '../../data/planetsData';
import SolarSystem, { angleAtTime, prefersReducedMotion, useOrbitClock } from '../../components/sims/SolarSystem';
import { BodyIcon } from '../../components/sims/BodyGlyph';
import NextStepButton from '../../components/mission/NextStepButton';
import DiscoveryCard from '../../components/mission/DiscoveryCard';
import HandDemo, { useHandDemo } from '../../components/sims/HandDemo';
import { useIdle } from '../../hooks/useIdle';

const MISSION_ID = 'orbital';

// Paso 2 · Explora: el Sistema Solar gira; cada cuerpo que se toca revela un descubrimiento.
export default function OrbitalExplore({ goNext }) {
  const { progress, dispatch, setAstro } = useSession();
  const mission = MISSIONS[MISSION_ID];
  const found = progress.missions[MISSION_ID].discoveries;
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [selected, setSelected] = useState(null);
  const [t] = useOrbitClock({ running: !paused });

  const byBody = useMemo(() => Object.fromEntries(mission.discoveries.map((d) => [d.body, d])), [mission]);
  const foundBodies = new Set(mission.discoveries.filter((d) => found.includes(d.id)).map((d) => d.body));
  const allFound = foundBodies.size === mission.discoveries.length;
  const nextMissing = mission.discoveries.find((d) => !found.includes(d.id));

  // Demostración "¿Cómo se juega?" la primera vez
  const simRef = useRef(null);
  const demo = useHandDemo('orbital-explore');

  // 20 s sin tocar nada → pista general; 40 s → pista concreta y Astro señala el cuerpo
  const idle = useIdle({ enabled: !allFound && !demo.playing, resetKey: found.length });
  useEffect(() => {
    if (!nextMissing || idle === 0) return;
    setAstro('hint', idle === 1 ? ASTRO.idleExplore : nextMissing.journalHint);
  }, [idle]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setAstro('idle', allFound ? mission.explore.done : mission.explore.intro);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const angles = Object.fromEntries(PLANETS.map((p) => [p.id, angleAtTime(p, t)]));

  const reveal = (bodyId) => {
    const d = byBody[bodyId];
    if (!d) return;
    setSelected(bodyId);
    const isNew = !found.includes(d.id);
    if (isNew) dispatch({ type: 'DISCOVER', missionId: MISSION_ID, discoveryId: d.id });
    const body = BODY_BY_ID[bodyId];
    const extra = body.order ? `Es el ${ORDINAL_WORDS[body.order]} planeta desde el Sol.` : '';
    setAstro(isNew ? 'celebrate' : 'idle', ASTRO.newDiscovery(d.title, d.text, extra));
  };

  const pulse = new Set(mission.discoveries.map((d) => d.body).filter((b) => !foundBodies.has(b)));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="flex flex-col rounded-3xl border-2 border-edge bg-space/80 p-2 lg:min-h-0">
        <div ref={simRef} className="relative lg:min-h-0 lg:flex-1">
          <SolarSystem
            angles={angles}
            labels={foundBodies}
            highlight={selected ? new Set([selected]) : undefined}
            pulse={pulse}
            pointer={idle >= 2 ? nextMissing?.body : null}
            onSelect={reveal}
            fill
            bodyScale={1.4}
          />
          <HandDemo containerRef={simRef} targets={['g[aria-label="Sol"]']} playing={demo.playing} onDone={demo.done} />
        </div>
        <div className="flex flex-wrap items-center gap-3 px-2 pt-1">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-2 rounded-xl bg-card px-4 py-2 font-bold hover:bg-edge"
          >
            {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
            {paused ? 'Mover' : 'Pausar'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAstro('idle', ASTRO.demoAgain);
              demo.replay();
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-card px-3 py-2 font-bold text-astro hover:bg-edge"
            aria-label="¿Cómo se juega?"
            title="¿Cómo se juega?"
          >
            <HelpCircle size={18} aria-hidden="true" />
            <span className="hidden xl:inline">¿Cómo se juega?</span>
          </button>
          <p className="text-sm text-ink-soft">{mission.explore.note}</p>
          {allFound && (
            <div className="animate-pop ml-auto flex items-center gap-3">
              <p className="font-extrabold text-success">¡Descubriste los 9!</p>
              <NextStepButton label="Ir a los retos" onClick={goNext} small />
            </div>
          )}
        </div>
      </div>

      <aside className="flex flex-col gap-3 rounded-3xl border-2 border-edge bg-card p-3 lg:min-h-0 lg:overflow-y-auto">
        <div>
          <p className="flex items-baseline justify-between">
            <span className="text-sm font-bold uppercase tracking-wide text-ink-soft">Descubrimientos</span>
            <span className="text-xl font-black">
              <span className="text-astro">{foundBodies.size}</span> / {mission.discoveries.length}
            </span>
          </p>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-space">
            <div
              className="h-full rounded-full bg-astro transition-all"
              style={{ width: `${(foundBodies.size / mission.discoveries.length) * 100}%` }}
            />
          </div>
        </div>

        <ul className="flex flex-wrap justify-center gap-1 sm:justify-between sm:gap-0.5" aria-label="Cuerpos por descubrir">
          {mission.discoveries.map((d) => {
            const body = BODY_BY_ID[d.body];
            const isFound = foundBodies.has(d.body);
            return (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => reveal(d.body)}
                  title={isFound ? body.name : d.journalHint}
                  aria-label={isFound ? body.name : `Sin descubrir: ${d.journalHint}`}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition sm:h-8 sm:w-8 ${
                    selected === d.body ? 'border-control bg-space' : 'border-transparent bg-space/60 hover:border-edge'
                  }`}
                >
                  {isFound ? (
                    <BodyIcon body={body} size={24} />
                  ) : (
                    <span className="text-sm font-black text-ink-soft">?</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="lg:min-h-0 lg:flex-1">
          {selected && foundBodies.has(selected) ? (
            <DiscoveryCard key={selected} discovery={byBody[selected]} fill />
          ) : (
            <p className="flex h-full items-center justify-center rounded-2xl border border-dashed border-edge p-4 text-center text-ink-soft">
              Toca un cuerpo del simulador para ver su foto real y su secreto. 🔭
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
