import { useEffect, useMemo, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { MISSIONS } from '../../data/missionsData';
import { ASTRO } from '../../data/astroLines';
import { BODY_BY_ID, GIANTS, GROUPS, ROCKY } from '../../data/planetsData';
import PlanetRow from '../../components/sims/PlanetRow';
import NextStepButton from '../../components/mission/NextStepButton';
import DiscoveryCard from '../../components/mission/DiscoveryCard';
import HandDemo, { useHandDemo } from '../../components/sims/HandDemo';
import RichText from '../../components/ui/RichText';
import { plainText } from '../../data/glossary';
import { useIdle } from '../../hooks/useIdle';

const MISSION_ID = 'sorter';

// Paso 2 · Explora: el escáner. Al tocar un planeta se abre y muestra sus capas.
// Descubrimientos: de roca, de gas, los rocosos cerca, los gigantes lejos y el cinturón de asteroides.
export default function SorterExplore({ goNext }) {
  const { progress, dispatch, setAstro } = useSession();
  const mission = MISSIONS[MISSION_ID];
  const found = progress.missions[MISSION_ID].discoveries;
  const has = (id) => found.includes(id);
  const byId = useMemo(() => Object.fromEntries(mission.discoveries.map((d) => [d.id, d])), [mission]);

  // Planetas ya escaneados en esta visita (si ya se descubrió un grupo, se cuenta como escaneado)
  const [scanned, setScanned] = useState(
    () =>
      new Set([
        ...(found.includes('sorter-near') ? ROCKY.map((p) => p.id) : []),
        ...(found.includes('sorter-far') ? GIANTS.map((p) => p.id) : []),
      ]),
  );
  const [selected, setSelected] = useState(null); // id del planeta o 'belt'
  const [shown, setShown] = useState(null); // descubrimiento que se muestra en la tarjeta

  const allFound = mission.discoveries.every((d) => found.includes(d.id));
  const nextMissing = mission.discoveries.find((d) => !found.includes(d.id));

  const simRef = useRef(null);
  const demo = useHandDemo('sorter-explore');

  useEffect(() => {
    setAstro('idle', allFound ? mission.explore.done : mission.explore.intro);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Pistas por inactividad: 20 s general, 40 s concreta y Astro señala dónde tocar
  const idle = useIdle({ enabled: !allFound && !demo.playing, resetKey: `${found.length}-${scanned.size}` });
  useEffect(() => {
    if (!nextMissing || idle === 0) return;
    setAstro('hint', idle === 1 ? ASTRO.idleExplore : nextMissing.journalHint);
  }, [idle]); // eslint-disable-line react-hooks/exhaustive-deps

  const targetOf = (d) => {
    if (!d) return null;
    if (d.id === 'sorter-belt') return 'belt';
    const group = d.id === 'sorter-rock' || d.id === 'sorter-near' ? ROCKY : GIANTS;
    return group.find((p) => !scanned.has(p.id))?.id ?? group[0].id;
  };

  const discover = (ids, extra = '') => {
    ids.forEach((discoveryId) => dispatch({ type: 'DISCOVER', missionId: MISSION_ID, discoveryId }));
    const d = byId[ids[ids.length - 1]];
    setAstro('celebrate', ASTRO.newDiscovery(d.title, d.text, extra));
  };

  const reveal = (id) => {
    setSelected(id);
    if (id === 'belt') {
      setShown('sorter-belt');
      if (!has('sorter-belt')) discover(['sorter-belt']);
      else setAstro('idle', ASTRO.newDiscovery(byId['sorter-belt'].title, byId['sorter-belt'].text));
      return;
    }
    const planet = BODY_BY_ID[id];
    const next = new Set(scanned).add(id);
    setScanned(next);
    const typeId = planet.type === 'rocky' ? 'sorter-rock' : 'sorter-gas';
    const groupId = planet.type === 'rocky' ? 'sorter-near' : 'sorter-far';
    const group = planet.type === 'rocky' ? ROCKY : GIANTS;
    const fresh = [];
    if (!has(typeId)) fresh.push(typeId);
    if (!has(groupId) && group.every((p) => next.has(p.id))) fresh.push(groupId);
    setShown(fresh[fresh.length - 1] ?? typeId);
    if (fresh.length) discover(fresh, fresh[0] === typeId ? `${planet.name} es uno de ellos.` : '');
    else setAstro('idle', mission.scan[planet.type](planet.name));
  };

  const pulse = new Set([
    ...[...ROCKY, ...GIANTS].filter((p) => !scanned.has(p.id)).map((p) => p.id),
    ...(has('sorter-belt') ? [] : ['belt']),
  ]);
  const badges = Object.fromEntries([...scanned].map((pid) => [pid, GROUPS[BODY_BY_ID[pid].type].icon]));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="flex min-w-0 flex-col rounded-3xl border-2 border-edge bg-space/80 p-2 lg:min-h-0">
        <p className="pb-1 text-center text-sm font-bold text-ink-soft sm:hidden">← Desliza para ver todos los planetas →</p>
        <div ref={simRef} className="relative overflow-x-auto sm:overflow-visible lg:min-h-0 lg:flex-1">
          <PlanetRow
            onSelect={reveal}
            pulse={pulse}
            highlight={selected ? new Set([selected]) : undefined}
            badges={badges}
            pointer={idle >= 2 ? targetOf(nextMissing) : null}
            fill
          />
          <HandDemo containerRef={simRef} targets={['[data-body="earth"]']} playing={demo.playing} onDone={demo.done} />
        </div>
        <div className="flex flex-wrap items-center gap-3 px-2 pt-1">
          <p className="rounded-xl bg-card px-3 py-2 text-sm font-bold">
            Escaneados: <span className="text-astro">{scanned.size}</span> de 8
          </p>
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
              <p className="font-extrabold text-success">¡Descubriste los 5!</p>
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
            <DiscoveryCard
              key={`${shown}-${selected}`}
              discovery={byId[shown]}
              body={(shown === 'sorter-rock' || shown === 'sorter-gas') && selected !== 'belt' ? selected : undefined}
              fill
            />
          ) : (
            <p className="flex h-full items-center justify-center rounded-2xl border border-dashed border-edge p-4 text-center text-ink-soft">
              <span>
                <RichText text="Toca un planeta para abrirlo y ver qué tiene por dentro. 🔬" />
              </span>
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
