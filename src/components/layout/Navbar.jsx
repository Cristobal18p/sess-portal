import { Link, NavLink, useLocation } from 'react-router';
import { BookOpen, House, Info, Map as MapIcon, Puzzle, Star, Volume2, VolumeX } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { useSpeech } from '../../hooks/useSpeech';
import { TOTAL_STARS } from '../../data/routeData';
import FontSizeControl from '../ui/FontSizeControl';

// Páginas principales: en pantallas chicas solo se ve el ícono
const PAGES = [
  { to: '/', label: 'Inicio', Icon: House, end: true },
  { to: '/mapa', label: 'Mapa', Icon: MapIcon },
  { to: '/materiales', label: 'Materiales', Icon: Puzzle },
  { to: '/acerca', label: 'Acerca', Icon: Info },
];

export default function Navbar({ onOpenJournal }) {
  const { progress, dispatch, totalStars, totalDiscoveries, catalogDiscoveries, teacherMode } = useSession();
  const { stop } = useSpeech();
  const voiceOn = progress.guide.voiceOn;
  // La voz solo existe dentro de las misiones: el interruptor aparece solo ahí.
  const inMission = useLocation().pathname.startsWith('/mision');

  const toggleVoice = () => {
    if (voiceOn) stop();
    dispatch({ type: 'SET_VOICE', on: !voiceOn });
  };

  return (
    // @container: los textos se esconden según el espacio real, también cuando el estudiante agranda la letra
    <header className="@container sticky top-0 z-30 border-b border-edge bg-space/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center gap-1 px-1.5 py-2 sm:gap-3 sm:px-4 sm:py-2.5" aria-label="Principal">
        <Link to="/" className="flex shrink-0 items-center gap-2 rounded-xl font-extrabold text-ink sm:pr-2">
          <img src="/favicon.svg" alt="" className="h-7 w-7 sm:h-9 sm:w-9" />
          <span className="hidden whitespace-nowrap leading-tight @min-[56rem]:block">
            Explorando el
            <br />
            Sistema Solar
          </span>
        </Link>

        {teacherMode && (
          <span className="rounded-full border border-astro/50 bg-astro/10 px-1.5 py-0.5 text-[11px] font-bold text-astro sm:px-2.5 sm:text-xs">
            <span className="hidden sm:inline">Modo </span>docente
          </span>
        )}

        <ul className="flex items-center gap-0.5 sm:gap-1">
          {PAGES.map(({ to, label, Icon, end }) => (
            // En celular el logo ya lleva al inicio, así que el enlace «Inicio» se oculta para que la barra quepa.
            <li key={to} className={to === '/' ? 'hidden sm:block' : undefined}>
              <NavLink
                to={to}
                end={end}
                aria-label={label}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-xl px-1 py-2 font-bold transition sm:px-2.5 xl:px-3 ${
                    isActive ? 'bg-control/20 text-control' : 'text-ink-soft hover:bg-card hover:text-ink'
                  }`
                }
              >
                <Icon size={19} aria-hidden="true" />
                <span className="hidden @min-[72rem]:inline">{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <div
            className="flex items-center gap-1 rounded-xl bg-card px-1.5 py-1.5 text-sm font-bold text-astro sm:gap-1.5 sm:px-3 sm:py-2 sm:text-base"
            title="Estrellas ganadas"
            aria-label={`Estrellas: ${totalStars} de ${TOTAL_STARS}`}
          >
            <Star size={18} fill="currentColor" aria-hidden="true" />
            <span>
              {totalStars}
              <span className="hidden text-ink-soft sm:inline">/{TOTAL_STARS}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenJournal}
            className="flex items-center gap-1 rounded-xl bg-card px-1.5 py-1.5 text-sm font-bold text-success transition hover:bg-edge sm:gap-1.5 sm:px-3 sm:py-2 sm:text-base"
            aria-label={`Abrir diario de descubrimientos: ${totalDiscoveries} de ${catalogDiscoveries}`}
          >
            <BookOpen size={18} aria-hidden="true" />
            <span className="hidden sm:inline">Diario</span>
            <span>
              {totalDiscoveries}
              <span className="hidden text-ink-soft sm:inline">/{catalogDiscoveries}</span>
            </span>
          </button>

          {inMission && (
            <button
              type="button"
              onClick={toggleVoice}
              className={`flex h-9 w-8 items-center justify-center rounded-xl transition sm:h-10 sm:w-10 ${
                voiceOn ? 'bg-control/20 text-control' : 'bg-card text-ink-soft'
              } hover:bg-edge`}
              aria-pressed={voiceOn}
              aria-label={voiceOn ? 'Apagar la voz de Astro' : 'Encender la voz de Astro'}
              title={voiceOn ? 'Voz encendida' : 'Voz apagada'}
            >
              {voiceOn ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}
            </button>
          )}

          <FontSizeControl />
        </div>
      </nav>
    </header>
  );
}
