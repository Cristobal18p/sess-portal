import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Check, Lock, Star } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { STOPS } from '../data/routeData';
import { MISSIONS } from '../data/missionsData';
import { ASTRO } from '../data/astroLines';
import AstroGuide from '../components/astro/AstroGuide';
import AstroAvatar from '../components/astro/AstroAvatar';

// Posición de cada parada en el mapa (porcentaje del ancho y alto)
const POSITIONS = [
  { x: 9, y: 70 },
  { x: 26, y: 30 },
  { x: 44, y: 68 },
  { x: 61, y: 30 },
  { x: 77, y: 68 },
  { x: 92, y: 30 },
];

// Curva suave que pasa por todas las paradas (en un lienzo de 1000 × 500)
function routePath() {
  const pts = POSITIONS.map((p) => [p.x * 10, p.y * 5]);
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i += 1) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += ` C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

const PATH = routePath();

export default function ExplorationMap() {
  const navigate = useNavigate();
  const location = useLocation();
  const { progress, setAstro, isStopUnlocked, isStopCompleted, currentStop, hasProgress, storageOk, teacherMode } = useSession();

  useEffect(() => {
    const blocked = location.state?.blockedStop;
    if (blocked) {
      const index = STOPS.findIndex((s) => s.id === blocked);
      setAstro('alert', ASTRO.mapLocked(STOPS[index - 1]?.title ?? 'la parada anterior'));
      navigate('/mapa', { replace: true, state: null });
      return;
    }
    if (!storageOk && !teacherMode) setAstro('alert', ASTRO.noStorage);
    else if (!currentStop) setAstro('celebrate', ASTRO.mapDone);
    else if (hasProgress && currentStop.number > 1) setAstro('idle', ASTRO.mapNext(currentStop.title));
    else setAstro('idle', ASTRO.mapIntro);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openStop = (stop, index) => {
    if (isStopUnlocked(stop.id)) {
      navigate(stop.path);
      return;
    }
    setAstro('alert', ASTRO.mapLocked(STOPS[index - 1].title));
  };

  const starsOf = (stop) => (stop.kind === 'mission' ? progress.missions[stop.id].stars : null);
  // Descubrimientos de la parada: "4/9 🔭" (solo misiones con contenido)
  const discOf = (stop) => {
    const total = stop.kind === 'mission' ? MISSIONS[stop.id]?.discoveries.length ?? 0 : 0;
    return total ? { found: progress.missions[stop.id].discoveries.length, total } : null;
  };

  return (
    <div className="flex flex-col gap-4 lg:min-h-0 lg:flex-1">
      <AstroGuide />

      <h1 className="sr-only">Mapa de exploración</h1>

      {/* Mapa (computadora) */}
      {/* En computadora el mapa conserva su proporción 2:1 y se ajusta al alto disponible */}
      <div className="hidden lg:block lg:min-h-[24rem] lg:flex-1 lg:[container-type:size]">
      <div className="relative mx-auto aspect-[2/1] w-full overflow-hidden rounded-3xl border border-edge bg-card/50 lg:w-[min(100cqw,200cqh)]">
        <svg viewBox="0 0 1000 500" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="route" x1="0" x2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#FBBF24" />
            </linearGradient>
          </defs>
          {/* Planetas decorativos */}
          <circle cx="960" cy="470" r="80" fill="#F59E0B" opacity="0.12" />
          <circle cx="40" cy="40" r="50" fill="#38BDF8" opacity="0.1" />
          <path d={PATH} fill="none" stroke="#334155" strokeWidth="14" strokeLinecap="round" />
          <path d={PATH} fill="none" stroke="url(#route)" strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round" />
        </svg>

        {STOPS.map((stop, i) => {
          const pos = POSITIONS[i];
          const unlocked = isStopUnlocked(stop.id);
          const done = isStopCompleted(stop.id);
          const isCurrent = currentStop?.id === stop.id;
          const stars = starsOf(stop);
          const disc = discOf(stop);
          return (
            <div
              key={stop.id}
              className="absolute flex w-40 -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center"
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            >
              {isCurrent && (
                <div className="pointer-events-none absolute -top-24">
                  <AstroAvatar mood="idle" size={56} />
                </div>
              )}
              <button
                type="button"
                onClick={() => openStop(stop, i)}
                className={`relative flex h-20 w-20 items-center justify-center rounded-full border-4 text-4xl transition hover:scale-105 ${
                  isCurrent ? 'animate-glow' : ''
                } ${unlocked ? 'bg-space' : 'bg-card opacity-70 grayscale'}`}
                style={{ borderColor: unlocked ? stop.color : '#334155' }}
                aria-label={`Parada ${stop.number}: ${stop.title}${done ? ', completada' : unlocked ? '' : ', bloqueada'}`}
              >
                <span aria-hidden="true">{stop.emoji}</span>
                {!unlocked && (
                  <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-edge text-ink">
                    <Lock size={16} aria-hidden="true" />
                  </span>
                )}
                {done && (
                  <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-success text-space">
                    <Check size={18} strokeWidth={3} aria-hidden="true" />
                  </span>
                )}
              </button>
              <div className="mt-2 flex flex-col items-center rounded-xl bg-space/85 px-2.5 py-1">
                <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">Parada {stop.number}</p>
                <p className="font-extrabold leading-tight">{stop.title}</p>
                {stars !== null && (
                  <p className="mt-0.5 flex items-center gap-2">
                    <span className="flex gap-0.5 text-astro" aria-label={`${stars} de 3 estrellas`}>
                      {[1, 2, 3].map((n) => (
                        <Star key={n} size={16} fill={n <= stars ? 'currentColor' : 'none'} aria-hidden="true" />
                      ))}
                    </span>
                    {disc && (
                      <span className="text-xs font-bold text-success" aria-label={`${disc.found} de ${disc.total} descubrimientos`}>
                        {disc.found}/{disc.total} 🔭
                      </span>
                    )}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      </div>

      {/* Lista (celular y tableta) */}
      <ol className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {STOPS.map((stop, i) => {
          const unlocked = isStopUnlocked(stop.id);
          const done = isStopCompleted(stop.id);
          const disc = discOf(stop);
          return (
            <li key={stop.id}>
              <button
                type="button"
                onClick={() => openStop(stop, i)}
                className={`flex w-full items-center gap-4 rounded-2xl border-2 bg-card p-4 text-left ${unlocked ? '' : 'opacity-60'}`}
                style={{ borderColor: unlocked ? stop.color : '#334155' }}
              >
                <span className="text-4xl" aria-hidden="true">{stop.emoji}</span>
                <span className="flex-1">
                  <span className="block text-sm font-bold text-ink-soft">Parada {stop.number}</span>
                  <span className="block text-lg font-extrabold">{stop.title}</span>
                  {disc && (
                    <span className="block text-sm font-bold text-success">
                      {disc.found}/{disc.total} 🔭
                    </span>
                  )}
                </span>
                {done ? <Check className="text-success" aria-label="Completada" /> : !unlocked && <Lock aria-label="Bloqueada" />}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
