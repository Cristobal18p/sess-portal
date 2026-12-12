import { useEffect, useMemo, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { MISSIONS } from '../../data/missionsData';
import { ASTRO } from '../../data/astroLines';
import { plainText } from '../../data/glossary';
import EarthMoonLab from '../../components/sims/EarthMoonLab';
import { gap, hourText, isDay, isLunarEclipse, isSolarEclipse, norm, phaseAt } from '../../components/sims/lunar';
import NextStepButton from '../../components/mission/NextStepButton';
import DiscoveryCard from '../../components/mission/DiscoveryCard';
import HandDemo, { useHandDemo } from '../../components/sims/HandDemo';
import RichText from '../../components/ui/RichText';
import { useIdle } from '../../hooks/useIdle';
import { EarthControls, MoonButtons, MoonViewer } from './Controls';

const MISSION_ID = 'eclipse';
const PHASE_GAP = 20; // qué tan cerca de la línea Sol–Tierra cuenta como luna llena o nueva
const EARTH_IDS = ['ecl-day', 'ecl-night', 'ecl-turn'];

// Paso 2 · Explora: girar la Tierra (día, noche, una vuelta) y mover la Luna (fases y eclipses).
export default function EclipseExplore({ goNext }) {
  const { progress, dispatch, setAstro } = useSession();
  const mission = MISSIONS[MISSION_ID];
  const found = progress.missions[MISSION_ID].discoveries;
  const has = (id) => found.includes(id);
  const byId = useMemo(() => Object.fromEntries(mission.discoveries.map((d) => [d.id, d])), [mission]);

  const [earth, setEarth] = useState(60); // las 4 de la tarde
  const [moon, setMoon] = useState(90); // cuarto creciente
  const [turned, setTurned] = useState(0); // grados girados en total
  const [shown, setShown] = useState(null);

  const allFound = mission.discoveries.every((d) => found.includes(d.id));
  const nextMissing = mission.discoveries.find((d) => !found.includes(d.id));

  const simRef = useRef(null);
  const demo = useHandDemo('eclipse-explore');

  useEffect(() => {
    setAstro('idle', allFound ? mission.explore.done : mission.explore.intro);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Pistas por inactividad: 20 s general, 40 s concreta y Astro señala dónde tocar
  const idle = useIdle({ enabled: !allFound && !demo.playing, resetKey: `${found.length}-${earth}-${moon}` });
  useEffect(() => {
    if (!nextMissing || idle === 0) return;
    setAstro('hint', idle === 1 ? ASTRO.idleExplore : nextMissing.journalHint);
  }, [idle]); // eslint-disable-line react-hooks/exhaustive-deps

  const report = (fresh, fallback) => {
    fresh.forEach((discoveryId) => dispatch({ type: 'DISCOVER', missionId: MISSION_ID, discoveryId }));
    if (fresh.length) {
      const d = byId[fresh[fresh.length - 1]];
      setShown(d.id);
      setAstro('celebrate', ASTRO.newDiscovery(d.title, d.text));
    } else {
      setAstro('idle', fallback);
    }
  };

  const spin = (delta) => {
    const next = norm(earth + delta);
    const total = turned + Math.abs(delta);
    setEarth(next);
    setTurned(total);
    const fresh = [];
    const dayNow = isDay(next);
    if (dayNow && !has('ecl-day')) fresh.push('ecl-day');
    if (!dayNow && !has('ecl-night')) fresh.push('ecl-night');
    if (total >= 360 && !has('ecl-turn')) fresh.push('ecl-turn');
    report(fresh, `En Panamá: ${hourText(next)}. ${dayNow ? 'Mira al Sol: es de día ☀️' : 'Le da la espalda al Sol: es de noche 🌙'}`);
  };

  const moveMoon = (angle) => {
    const next = norm(angle);
    setMoon(next);
    const fresh = [];
    if (gap(next, 180) <= PHASE_GAP && !has('ecl-full')) fresh.push('ecl-full');
    if (gap(next, 0) <= PHASE_GAP && !has('ecl-new')) fresh.push('ecl-new');
    if (isLunarEclipse(next) && !has('ecl-lunar')) fresh.push('ecl-lunar');
    if (isSolarEclipse(next) && !has('ecl-solar')) fresh.push('ecl-solar');
    const red = isLunarEclipse(next);
    report(fresh, red ? '¡La Luna está en la sombra de la Tierra!' : `Desde Panamá ves: ${phaseAt(next).name}.`);
  };

  const pointEarth = idle >= 2 && nextMissing && EARTH_IDS.includes(nextMissing.id);
  const pointMoon = idle >= 2 && nextMissing && !EARTH_IDS.includes(nextMissing.id);
  const moonPending = mission.discoveries.some((d) => !EARTH_IDS.includes(d.id) && !has(d.id));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="flex min-w-0 flex-col rounded-3xl border-2 border-edge bg-space/80 p-2 lg:min-h-0">
        <div ref={simRef} className="relative lg:min-h-0 lg:flex-1">
          <EarthMoonLab
            earthAngle={earth}
            moonAngle={moon}
            onMoonMove={moveMoon}
            pointer={pointMoon ? 'moon' : null}
            pulseMoon={moonPending}
            fill
          />
          <HandDemo
            containerRef={simRef}
            targets={['[data-demo="spin"]', '[data-demo="moon"]']}
            playing={demo.playing}
            onDone={demo.done}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 px-1 pt-1">
          <EarthControls angle={earth} onSpin={spin} ring={pointEarth} />
          <MoonButtons angle={moon} onMove={moveMoon} />
          <MoonViewer angle={moon} red={isLunarEclipse(moon)} compact />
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
            <span className="hidden 2xl:inline">¿Cómo se juega?</span>
          </button>
          {allFound ? (
            <div className="animate-pop ml-auto flex items-center gap-3">
              <p className="font-extrabold text-success">¡Descubriste los 7!</p>
              <NextStepButton label="Ir a los retos" onClick={goNext} small />
            </div>
          ) : (
            <p className="text-sm text-ink-soft">{mission.explore.note}</p>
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

        <ul className="flex justify-between gap-1" aria-label="Descubrimientos de la misión">
          {mission.discoveries.map((d) => {
            const isFound = has(d.id);
            return (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => isFound && setShown(d.id)}
                  title={isFound ? undefined : d.journalHint}
                  aria-label={isFound ? `Ver: ${plainText(d.title)}` : `Sin descubrir: ${d.journalHint}`}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-lg transition ${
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
                <RichText text="Gira la Tierra y mueve la Luna para descubrir qué pasa. 🔭" />
              </span>
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
