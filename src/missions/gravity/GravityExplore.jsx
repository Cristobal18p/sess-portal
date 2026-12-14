import { useEffect, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { MISSIONS } from '../../data/missionsData';
import { ASTRO } from '../../data/astroLines';
import { BODY_BY_ID, PLANETS, jumpOn, weightOn } from '../../data/planetsData';
import GravityStage, { weightText } from '../../components/sims/GravityStage';
import { BodyIcon } from '../../components/sims/BodyGlyph';
import NextStepButton from '../../components/mission/NextStepButton';
import GoalCard from '../../components/mission/GoalCard';
import ExplorePanel from '../../components/mission/ExplorePanel';
import HandDemo, { useHandDemo } from '../../components/sims/HandDemo';
import { useIdle } from '../../hooks/useIdle';

const MISSION_ID = 'gravity';
const ASTRO_KG = 35;
const BY_PLANET = { mars: 'grav-mars', jupiter: 'grav-jupiter', saturn: 'grav-saturn' };
const JUMPERS = ['mercury', 'mars']; // donde se descubre el salto altísimo
const inName = (p) => (p.id === 'earth' ? 'la Tierra' : p.name);

// Paso 2 · Explora: la báscula interplanetaria, un paso a la vez (Marte → saltar → Júpiter → Saturno).
// Lo que toca hacer ahora brilla; los demás planetas también se pueden tocar. No hay errores posibles.
export default function GravityExplore({ goNext }) {
  const { progress, dispatch, setAstro } = useSession();
  const { discoveries, explore } = MISSIONS[MISSION_ID];
  const found = progress.missions[MISSION_ID].discoveries;
  const has = (id) => found.includes(id);

  const [planetId, setPlanetId] = useState('earth');
  const [earthKg, setEarthKg] = useState(ASTRO_KG); // se puede probar otro peso; no se guarda
  const [jumpKey, setJumpKey] = useState(0);
  const [jumping, setJumping] = useState(false);
  const [shown, setShown] = useState(null);

  const goal = discoveries.find((d) => !has(d.id)) ?? null;
  const allFound = !goal;
  const canJumpNow = JUMPERS.includes(planetId);
  // Lo que brilla: un planeta o Astro (para saltar)
  const glow = !goal ? null : goal.id === 'grav-jump' ? (canJumpNow ? 'jump' : 'mars') : goal.body;
  const goalText = goal && (goal.id === 'grav-jump' && !canJumpNow ? goal.goalAway : goal.goal);

  const simRef = useRef(null);
  const demo = useHandDemo('gravity-explore');

  useEffect(() => {
    setAstro('idle', allFound ? explore.done : explore.intro);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Si pasa un rato sin tocar nada, Astro repite qué hacer
  const idle = useIdle({ enabled: !allFound && !demo.playing, steps: [20000], resetKey: `${found.length}-${planetId}-${jumpKey}` });
  useEffect(() => {
    if (idle && goalText) setAstro('hint', goalText);
  }, [idle]); // eslint-disable-line react-hooks/exhaustive-deps

  const report = (id, fallback) => {
    if (id) setShown(id);
    if (id && !has(id)) {
      dispatch({ type: 'DISCOVER', missionId: MISSION_ID, discoveryId: id });
      const d = discoveries.find((x) => x.id === id);
      setAstro('celebrate', ASTRO.newDiscovery(d.title, d.text));
    } else {
      setAstro('idle', fallback);
    }
  };

  const choose = (id) => {
    if (demo.playing) demo.done();
    if (id === planetId) return;
    setJumping(false);
    setPlanetId(id);
    const p = BODY_BY_ID[id];
    report(
      BY_PLANET[id],
      id === 'earth'
        ? `En la Tierra Astro pesa ${earthKg} kg.`
        : `En ${inName(p)} Astro pesa ${weightOn(id, earthKg)} kg: ${weightText(id)} que en la Tierra.`,
    );
  };

  const jump = () => {
    if (jumping) return;
    if (demo.playing) demo.done();
    setJumping(true);
    setJumpKey((k) => k + 1);
  };

  const landed = () => {
    setJumping(false);
    const cm = jumpOn(planetId);
    report(
      canJumpNow ? 'grav-jump' : null,
      planetId === 'earth' ? `En la Tierra Astro salta ${cm} cm.` : `En ${inName(BODY_BY_ID[planetId])} Astro saltó ${cm} cm. En la Tierra salta 30 cm.`,
    );
  };

  const step = goal && { number: found.length + 1, total: discoveries.length, text: goalText };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_21rem]">
      <div
        ref={simRef}
        className="relative flex min-w-0 flex-col gap-2 rounded-3xl border-2 border-edge bg-space/80 p-2 lg:min-h-0 lg:overflow-y-auto"
      >
        <HandDemo
          containerRef={simRef}
          targets={['[data-demo="planet-mars"]']}
          playing={demo.playing && !allFound}
          onDone={demo.done}
        />
        {step && <GoalCard {...step} className="lg:hidden" />}

        <ul className="grid shrink-0 grid-cols-4 gap-1.5 sm:grid-cols-8" aria-label="Elige un planeta">
          {PLANETS.map((p) => {
            const active = p.id === planetId;
            return (
              <li key={p.id} className="min-w-0">
                <button
                  type="button"
                  data-demo={`planet-${p.id}`}
                  onClick={() => choose(p.id)}
                  aria-pressed={active}
                  className={`flex h-full w-full flex-col items-center rounded-2xl border-2 px-0.5 pb-1 pt-1.5 text-sm font-extrabold leading-tight transition lg:text-xs xl:text-sm ${
                    active
                      ? 'border-control bg-control/15'
                      : glow === p.id
                        ? 'animate-ring border-astro bg-astro/10'
                        : 'border-edge bg-card hover:border-ink-soft'
                  }`}
                >
                  <BodyIcon body={p} size={32} />
                  {p.name}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="lg:min-h-56 lg:flex-1">
          <GravityStage planetId={planetId} earthKg={earthKg} jumpKey={jumpKey} onJump={jump} onJumped={landed} glowAstro={glow === 'jump' && !jumping} />
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 px-1">
          <button
            type="button"
            onClick={jump}
            disabled={jumping}
            className={`rounded-2xl bg-control px-5 py-2.5 text-lg font-black text-space hover:brightness-110 disabled:opacity-50 ${
              glow === 'jump' && !jumping ? 'animate-ring' : ''
            }`}
          >
            🦘 ¡Saltar!
          </button>
          {/* Probar otro peso es un extra: aparece cuando ya se descubrió todo, para no distraer antes */}
          {allFound ? (
            <label className="flex min-w-[14rem] flex-1 items-center gap-2 rounded-xl bg-card px-3 py-2 text-sm font-bold">
              <span className="leading-tight">Prueba otro peso</span>
              <input
                type="range"
                min="15"
                max="150"
                value={earthKg}
                onChange={(e) => setEarthKg(Number(e.target.value))}
                className="h-8 min-w-0 flex-1 accent-control"
                aria-label="Peso en la Tierra, en kilos"
              />
              <span className="w-14 text-right font-mono text-astro">{earthKg} kg</span>
            </label>
          ) : (
            <>
              {goal.id === 'grav-mars' && (
                <button
                  type="button"
                  onClick={() => {
                    setAstro('idle', ASTRO.demoAgain);
                    demo.replay();
                  }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-card px-3 py-2 font-bold text-astro hover:bg-edge"
                  aria-label="¿Cómo se juega?"
                  title="¿Cómo se juega?"
                >
                  <HelpCircle size={18} aria-hidden="true" />
                  <span className="hidden sm:inline lg:hidden xl:inline">¿Cómo se juega?</span>
                </button>
              )}
              <p className="min-w-40 flex-1 text-sm leading-tight text-ink-soft">{explore.note}</p>
            </>
          )}
          {allFound && (
            <div className="animate-pop ml-auto flex items-center gap-3">
              <p className="font-extrabold text-success">¡Descubriste los 4!</p>
              <NextStepButton label="Ir a los retos" onClick={goNext} small />
            </div>
          )}
        </div>
      </div>

      <ExplorePanel
        discoveries={discoveries}
        found={found}
        shown={shown}
        onShow={setShown}
        goal={step}
        empty="Aquí verás cada descubrimiento. ⚖️"
      />
    </div>
  );
}
