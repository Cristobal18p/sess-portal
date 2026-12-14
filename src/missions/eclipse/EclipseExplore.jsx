import { useEffect, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { MISSIONS } from '../../data/missionsData';
import { ASTRO } from '../../data/astroLines';
import EarthMoonLab from '../../components/sims/EarthMoonLab';
import { gap, hourText, isDay, isLunarEclipse, isSolarEclipse, phaseAt } from '../../components/sims/lunar';
import NextStepButton from '../../components/mission/NextStepButton';
import GoalCard from '../../components/mission/GoalCard';
import ExplorePanel from '../../components/mission/ExplorePanel';
import HandDemo, { useHandDemo } from '../../components/sims/HandDemo';
import { useIdle } from '../../hooks/useIdle';
import { MoonViewer, PanamaClock } from './Controls';

const MISSION_ID = 'eclipse';
const PHASE_GAP = 20; // qué tan cerca de la línea Sol–Tierra cuenta como luna llena o nueva
const EARTH_IDS = ['ecl-day', 'ecl-night', 'ecl-turn'];
const CHAIN_MS = 7000; // si al descubrir algo ya se cumple lo siguiente, se cuenta después de leer la primera tarjeta

// Adónde llevar a Panamá o a la Luna en cada paso. La luna llena y la nueva se marcan un poco fuera de la línea;
// los eclipses, justo en ella: así se nota la diferencia entre una fase y un eclipse.
const TARGET = {
  'ecl-day': { earth: 0 },
  'ecl-night': { earth: 180 },
  'ecl-full': { moon: 165 },
  'ecl-new': { moon: 15 },
  'ecl-solar': { moon: 0 },
  'ecl-lunar': { moon: 180 },
};

// Qué se cumple con la Tierra o la Luna donde quedaron
const REACHED = {
  earth: (a) => [gap(a, 0) <= 80 && 'ecl-day', gap(a, 180) <= 80 && 'ecl-night'],
  moon: (a) => [
    gap(a, 180) <= PHASE_GAP && 'ecl-full',
    gap(a, 0) <= PHASE_GAP && 'ecl-new',
    isSolarEclipse(a) && 'ecl-solar',
    isLunarEclipse(a) && 'ecl-lunar',
  ],
};

// Paso 2 · Explora: se arrastra la Tierra (día, noche, una vuelta) y después aparece la Luna (fases y eclipses).
// Un paso a la vez: siempre se ve qué hacer y adónde llevar cada cosa. No hay errores posibles.
export default function EclipseExplore({ goNext }) {
  const { progress, dispatch, setAstro } = useSession();
  const { discoveries, explore } = MISSIONS[MISSION_ID];
  const found = progress.missions[MISSION_ID].discoveries;
  const has = (id) => found.includes(id);

  const [earth, setEarth] = useState(225); // las 3 de la madrugada
  const [moon, setMoon] = useState(90); // cuarto creciente
  const [turned, setTurned] = useState(0); // grados girados en el paso "una vuelta"
  const [shown, setShown] = useState(null);
  const turnRef = useRef(0);
  const lastFound = useRef(0);
  const chain = useRef(0);

  const goal = discoveries.find((d) => !has(d.id)) ?? null;
  const allFound = !goal;
  const moonOn = allFound || !EARTH_IDS.includes(goal.id) || discoveries.some((d) => !EARTH_IDS.includes(d.id) && has(d.id));
  const target = TARGET[goal?.id] ?? {};
  const earthStep = Boolean(goal) && EARTH_IDS.includes(goal.id);
  const moonStep = target.moon !== undefined;

  const simRef = useRef(null);
  const earthDemo = useHandDemo('eclipse-drag-earth');
  const moonDemo = useHandDemo('eclipse-drag-moon');
  const demoPlaying = (earthStep && earthDemo.playing) || (moonStep && moonDemo.playing);

  useEffect(() => {
    setAstro('idle', allFound ? explore.done : moonOn ? explore.moonIntro : explore.intro);
    return () => clearTimeout(chain.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Al empezar el paso "una vuelta", la cuenta sale de cero
  useEffect(() => {
    turnRef.current = 0;
    setTurned(0);
  }, [goal?.id]);

  // Si pasa un rato sin tocar nada, Astro repite qué hacer
  const idle = useIdle({ enabled: !allFound && !demoPlaying, steps: [20000], resetKey: found.length });
  useEffect(() => {
    if (idle && goal) setAstro('hint', goal.goal);
  }, [idle]); // eslint-disable-line react-hooks/exhaustive-deps

  const discover = (d) => {
    lastFound.current = Date.now();
    dispatch({ type: 'DISCOVER', missionId: MISSION_ID, discoveryId: d.id });
    setShown(d.id);
    const extra = d.id === 'ecl-turn' && !moonOn ? explore.moonIntro : '';
    setAstro('celebrate', ASTRO.newDiscovery(d.title, d.text, extra));
  };

  // Revisa lo que se cumple al soltar. Cuenta un descubrimiento a la vez, para que alcance a leerlo.
  // Devuelve true si hubo algo nuevo.
  const check = (kind, angle) => {
    clearTimeout(chain.current);
    const reached = REACHED[kind](angle);
    const fresh = discoveries.filter((d) => reached.includes(d.id) && !has(d.id));
    if (!fresh.length) return false;
    discover(fresh.find((d) => d.id === goal?.id) ?? fresh[0]);
    if (fresh.length > 1) chain.current = setTimeout(() => checkRef.current(kind, angle), CHAIN_MS);
    return true;
  };
  const checkRef = useRef(check);
  checkRef.current = check;

  // Mensaje de lo que se ve, sin tapar la celebración de un descubrimiento recién hecho
  const tell = (text) => {
    if (Date.now() - lastFound.current > 3000) setAstro('idle', text);
  };

  const moveEarth = (angle, delta) => {
    if (earthDemo.playing) earthDemo.done();
    setEarth(angle);
    if (goal?.id !== 'ecl-turn') return;
    turnRef.current += delta;
    setTurned(turnRef.current);
    if (Math.abs(turnRef.current) >= 358) {
      turnRef.current = 0;
      discover(goal);
    }
  };
  const endEarth = (angle) => {
    if (check('earth', angle)) return;
    tell(`En Panamá: ${hourText(angle)}. ${isDay(angle) ? 'Mira al Sol: es de día ☀️' : 'Le da la espalda al Sol: es de noche 🌙'}`);
  };

  const moveMoon = (angle) => {
    if (moonDemo.playing) moonDemo.done();
    clearTimeout(chain.current);
    setMoon(angle);
  };
  const endMoon = (angle) => {
    if (check('moon', angle)) return;
    tell(isLunarEclipse(angle) ? '¡La Luna está en la sombra de la Tierra!' : `Desde Panamá ves: ${phaseAt(angle).name}.`);
  };

  const replay = () => {
    setAstro('idle', ASTRO.demoAgain);
    if (moonStep) moonDemo.replay();
    else earthDemo.replay();
  };

  const step = goal && { number: found.length + 1, total: discoveries.length, text: goal.goal };
  const note = has('ecl-solar') || has('ecl-lunar') ? explore.eclipseNote : explore.note;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="flex min-w-0 flex-col gap-2 rounded-3xl border-2 border-edge bg-space/80 p-2 lg:min-h-0">
        {step && <GoalCard {...step} className="lg:hidden" />}
        <div ref={simRef} className="relative lg:min-h-0 lg:flex-1">
          <EarthMoonLab
            earthAngle={earth}
            moonAngle={moon}
            showMoon={moonOn}
            onEarthMove={moveEarth}
            onEarthEnd={endEarth}
            onMoonMove={moveMoon}
            onMoonEnd={endMoon}
            earthTarget={target.earth ?? null}
            moonTarget={target.moon ?? null}
            turn={goal?.id === 'ecl-turn' ? turned : null}
            pulse={moonStep ? 'moon' : target.earth !== undefined ? 'earth' : null}
          />
          {target.earth !== undefined && (
            <HandDemo
              containerRef={simRef}
              targets={['[data-demo="panama"]', '[data-demo="earth-goal"]']}
              playing={earthDemo.playing}
              onDone={earthDemo.done}
              drag
            />
          )}
          {moonStep && (
            <HandDemo
              containerRef={simRef}
              targets={['[data-demo="moon"]', '[data-demo="moon-goal"]']}
              playing={moonDemo.playing}
              onDone={moonDemo.done}
              drag
            />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 px-1">
          <PanamaClock angle={earth} />
          {moonOn && <MoonViewer angle={moon} red={isLunarEclipse(moon)} compact />}
          {goal && goal.id !== 'ecl-turn' && (
            <button
              type="button"
              onClick={replay}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-card px-3 py-2 font-bold text-astro hover:bg-edge"
              aria-label="¿Cómo se juega?"
              title="¿Cómo se juega?"
            >
              <HelpCircle size={18} aria-hidden="true" />
              <span className="hidden sm:inline lg:hidden 2xl:inline">¿Cómo se juega?</span>
            </button>
          )}
          <p className="min-w-40 flex-1 text-sm leading-tight text-ink-soft">{note}</p>
          {allFound && (
            <div className="animate-pop ml-auto flex items-center gap-3">
              <p className="font-extrabold text-success">¡Descubriste los 7!</p>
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
        empty="Aquí verás cada descubrimiento. 🔭"
      />
    </div>
  );
}
