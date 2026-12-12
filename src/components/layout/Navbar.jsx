import { Link, useLocation } from 'react-router';
import { BookOpen, Star, Volume2, VolumeX } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { useSpeech } from '../../hooks/useSpeech';
import { TOTAL_STARS } from '../../data/routeData';
import FontSizeControl from '../ui/FontSizeControl';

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
    <header className="sticky top-0 z-30 border-b border-edge bg-space/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-4" aria-label="Principal">
        <Link to="/" className="flex items-center gap-2 rounded-xl pr-2 font-extrabold text-ink">
          <img src="/favicon.svg" alt="" className="h-9 w-9" />
          <span className="hidden leading-tight sm:block">
            Explorando el
            <br />
            Sistema Solar
          </span>
        </Link>

        {teacherMode && (
          <span className="rounded-full border border-astro/50 bg-astro/10 px-2 py-0.5 text-xs font-bold text-astro sm:px-2.5">
            <span className="hidden sm:inline">Modo </span>docente
          </span>
        )}

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/mapa"
            className="hidden rounded-xl px-3 py-2 font-bold text-ink-soft transition hover:bg-card hover:text-ink md:block"
          >
            Mapa
          </Link>

          <div
            className="flex items-center gap-1.5 rounded-xl bg-card px-2 py-2 font-bold text-astro sm:px-3"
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
            className="flex items-center gap-1.5 rounded-xl bg-card px-2 py-2 font-bold text-success transition hover:bg-edge sm:px-3"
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
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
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
