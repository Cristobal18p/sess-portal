import { useEffect, useMemo, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { MISSIONS } from '../../data/missionsData';
import { ASTRO } from '../../data/astroLines';
import { plainText } from '../../data/glossary';
import { BODY_BY_ID, PLANETS, jumpOn, weightOn } from '../../data/planetsData';
import GravityStage from '../../components/sims/GravityStage';
import { BodyIcon } from '../../components/sims/BodyGlyph';
import NextStepButton from '../../components/mission/NextStepButton';
import DiscoveryCard from '../../components/mission/DiscoveryCard';
import HandDemo, { useHandDemo } from '../../components/sims/HandDemo';
import RichText from '../../components/ui/RichText';
import { useIdle } from '../../hooks/useIdle';

const MISSION_ID = 'gravity';
const ASTRO_KG = 35;
const BY_PLANET = { mars: 'grav-mars', jupiter: 'grav-jupiter', saturn: 'grav-saturn' };
const JUMPERS = ['mercury', 'mars']; // donde se descubre el salto altísimo
const inName = (p) => (p.id === 'earth' ? 'la Tierra' : p.name);

// Paso 2 · Explora: la báscula interplanetaria. Elegir planeta, ver el peso y hacer saltar a Astro.
export default function GravityExplore({ goNext }) {
  const { progress, dispatch, setAstro } = useSession();
  const mission = MISSIONS[MISSION_ID];
  const found = progress.missions[MISSION_ID].discoveries;
  const has = (id) => found.includes(id);
  const byId = useMemo(() => Object.fromEntries(mission.discoveries.map((d) => [d.id, d])), [mission]);

  const [planetId, setPlanetId] = useState('earth');
  const [earthKg, setEarthKg] = useState(ASTRO_KG); // se puede probar otro peso; no se guarda
  const [jumpKey, setJumpKey] = useState(0);
  const [jumping, setJumping] = useState(false);
  const [shown, setShown] = useState(null);

  const allFound = mission.discoveries.every((d) => found.includes(d.id));
  const nextMissing = mission.discoveries.find((d) => !found.includes(d.id));

  const simRef = useRef(null);
  const demo = useHandDemo('gravity-explore');

  useEffect(() => {
    setAstro('idle', allFound ? mission.explore.done : mission.explore.intro);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Pistas por inactividad: 20 s general, 40 s concreta y Astro señala dónde tocar
  const idle = useIdle({ enabled: !allFound && !demo.playing, resetKey: `${found.length}-${planetId}-${jumpKey}` });
  useEffect(() => {
    if (!nextMissing || idle === 0) return;
    setAstro('hint', idle === 1 ? ASTRO.idleExplore : nextMissing.journalHint);
  }, [idle]); // eslint-disable-line react-hooks/exhaustive-deps

  const report = (id, fallback) => {
    if (id && !has(id)) {
      dispatch({ type: 'DISCOVER', missionId: MISSION_ID, discoveryId: id });
      setShown(id);
      const d = byId[id];
      setAstro('celebrate', ASTRO.newDiscovery(d.title, d.text));
    } else {
      if (id) setShown(id);
      setAstro('idle', fallback);
    }
  };

  const choose = (id) => {
    if (jumping) return;
    setPlanetId(id);
    const p = BODY_BY_ID[id];
    report(BY_PLANET[id], `En ${inName(p)} Astro pesa ${weightOn(id, earthKg)} kg. ¿Y si salta?`);
  };

  const jump = () => {
    if (jumping) return;
    setJumping(true);
    setJumpKey((k) => k + 1);
  };

  const landed = () => {
    setJumping(false);
    const p = BODY_BY_ID[planetId];
    const text = `En ${inName(p)} Astro saltó ${jumpOn(planetId)} cm. En la Tierra salta 30 cm.`;
    report(JUMPERS.includes(planetId) ? 'grav-jump' : null, text);
  };

  // Qué señalar cuando el niño lleva rato sin avanzar
  const pointer = (() => {
    if (idle < 2 || !nextMissing) return null;
    if (nextMissing.id === 'grav-jump') return JUMPERS.includes(planetId) ? 'jump' : 'mars';
    return nextMissing.body;
  })();
  const pulse = new Set(Object.keys(BY_PLANET).filter((id) => !has(BY_PLANET[id])));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div ref={simRef} className="relative flex min-w-0 flex-col gap-2 rounded-3xl border-2 border-edge bg-space/80 p-2 lg:min-h-0">
        <HandDemo
          containerRef={simRef}
          targets={['[data-demo="planet-mars"]', '[data-demo="jump"]']}
          playing={demo.playing}
          onDone={demo.done}
        />

        <ul className="flex flex-wrap justify-center gap-1.5" aria-label="Elige un planeta">
          {PLANETS.map((p) => {
            const active = p.id === planetId;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  data-demo={`planet-${p.id}`}
                  onClick={() => choose(p.id)}
                  aria-pressed={active}
                  className={`flex min-w-[4.8rem] flex-col items-center whitespace-nowrap rounded-2xl border-2 px-2 pb-1 pt-1.5 text-sm font-extrabold transition ${
                    active
                      ? 'border-control bg-control/15'
                      : pointer === p.id
                        ? 'animate-ring border-astro'
                        : pulse.has(p.id)
                          ? 'border-astro/40 bg-card hover:border-astro'
                          : 'border-edge bg-card hover:border-ink-soft'
                  }`}
                >
                  <BodyIcon body={p} size={34} />
                  {p.name}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="min-h-0 lg:flex-1">
          <GravityStage planetId={planetId} earthKg={earthKg} jumpKey={jumpKey} onJumped={landed} />
        </div>

        <div className="flex flex-wrap items-center gap-3 px-1">
          <button
            type="button"
            data-demo="jump"
            onClick={jump}
            disabled={jumping}
            className={`rounded-2xl bg-control px-5 py-2.5 text-lg font-black text-space hover:brightness-110 disabled:opacity-50 ${
              pointer === 'jump' ? 'animate-ring' : ''
            }`}
          >
            🦘 ¡Saltar!
          </button>
          <label className="flex min-w-[14rem] flex-1 items-center gap-2 rounded-xl bg-card px-3 py-2 text-sm font-bold">
            <span className="whitespace-nowrap">En la Tierra pesa</span>
            <input
              type="range"
              min="15"
              max="150"
              value={earthKg}
              onChange={(e) => setEarthKg(Number(e.target.value))}
              className="min-w-0 flex-1 accent-control"
              aria-label="Peso en la Tierra, en kilos"
            />
            <span className="w-14 text-right font-mono text-astro">{earthKg} kg</span>
          </label>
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
              <p className="font-extrabold text-success">¡Descubriste los 4!</p>
              <NextStepButton label="Ir a los retos" onClick={goNext} small />
            </div>
          )}
        </div>
      </div>

      <aside className="flex flex-col gap-3 rounded-3xl border-2 border-edge bg-card p-3 lg:min-h-0">
        <div>
          <p className="flex items-baseline justify-between">
            <span className="text-sm font-bold uppercase tracking-wide text-ink-soft">Descubrimientos</span>
            <span className="text-xl font-black">
              <span className="text-astro">{found.length}</span> / {mission.discoveries.length}
            </span>
          </p>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-space">
            <div
              className="h-full rounded-full bg-astro transition-all"
              style={{ width: `${(found.length / mission.discoveries.length) * 100}%` }}
            />
          </div>
        </div>

        <ul className="flex justify-around gap-1" aria-label="Descubrimientos de la misión">
          {mission.discoveries.map((d) => {
            const isFound = has(d.id);
            return (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => isFound && setShown(d.id)}
                  title={isFound ? undefined : d.journalHint}
                  aria-label={isFound ? `Ver: ${plainText(d.title)}` : `Sin descubrir: ${d.journalHint}`}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border-2 text-xl transition ${
                    shown === d.id ? 'border-control bg-space' : 'border-transparent bg-space/60 hover:border-edge'
                  }`}
                >
                  {isFound ? <span aria-hidden="true">{d.icon}</span> : <span className="text-sm font-black text-ink-soft">?</span>}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="lg:min-h-0 lg:flex-1">
          {shown && has(shown) ? (
            <DiscoveryCard key={shown} discovery={byId[shown]} fill />
          ) : (
            <p className="flex h-full items-center justify-center rounded-2xl border border-dashed border-edge p-4 text-center text-ink-soft">
              <span>
                <RichText text="Elige un planeta para pesar a Astro allí y luego hazlo saltar. ⚖️" />
              </span>
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
