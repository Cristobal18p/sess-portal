import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Star } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { MISSIONS, discoveryById } from '../../data/missionsData';
import { ASTRO } from '../../data/astroLines';
import AstroAvatar from '../astro/AstroAvatar';
import { useNarration } from '../../hooks/useNarration';
import SpeakButton from '../ui/SpeakButton';
import NextStepButton from './NextStepButton';
import Celebration from '../ui/Celebration';
import RealClip from './RealClip';
import DiscoveryCard from './DiscoveryCard';
import PracticeCard from '../materials/PracticeCard';
import { MATERIAL_BY_ID, MISSION_PRACTICE } from '../../data/materialsData';
import { useMaterialViewer } from '../../hooks/useMaterialViewer';

// Paso 4 · Cierre: comparar la idea inicial con lo descubierto y reflexionar. No hay ejercicio.
export default function MissionClosing({ missionId }) {
  const navigate = useNavigate();
  const { progress, dispatch, setAstro } = useSession();
  const { closing, curiosity } = MISSIONS[missionId];
  const [clipOk, setClipOk] = useState(Boolean(closing.clip)); // se oculta si el video aún no está
  const state = progress.missions[missionId];
  const answerLabel = curiosity.options.find((o) => o.id === state.curiosity)?.label;
  const recap = closing.recap(answerLabel ?? '?');
  const { narrate, speaking } = useNarration();
  const [justDone, setJustDone] = useState(false); // la misión se cumplió en esta visita
  const { openMaterial, viewer } = useMaterialViewer();
  const practice = MATERIAL_BY_ID[MISSION_PRACTICE[missionId]];

  useEffect(() => {
    narrate(state.completed ? closing.done.text : `${recap} ${ASTRO.closingAsk.text}`);
    setAstro(state.completed ? 'celebrate' : 'idle', state.completed ? closing.done : recap);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (changedMind) => {
    dispatch({ type: 'COMPLETE_CLOSING', missionId, changedMind });
    setJustDone(true);
    setAstro('celebrate', closing.done);
    narrate(closing.done.text);
  };

  const cards = closing.keyDiscoveries.map((id) => discoveryById(missionId, id)).filter(Boolean);

  // En pantallas grandes, dos columnas que llenan el alto: a la izquierda el mensaje, lo más importante, la pregunta o
  // "¡Misión cumplida!" y la práctica; a la derecha el video, que toma todo el alto para verse grande también en laptop.
  // Sin video, todo va en una sola columna.
  const wide = clipOk;
  return (
    <div
      className={
        wide
          ? 'flex flex-col gap-4 lg:grid lg:h-full lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-[auto_minmax(0,1fr)_auto_auto] lg:gap-x-4 lg:gap-y-2.5'
          : 'space-y-4'
      }
    >
      <div className="flex items-center gap-3 rounded-3xl border-2 border-edge bg-card px-4 py-1.5">
        <AstroAvatar mood={state.completed ? 'celebrate' : 'idle'} talking={speaking} size={52} />
        <p className="flex-1 text-lg font-bold leading-snug">{recap}</p>
        <SpeakButton text={recap} />
      </div>

      <div className="lg:min-h-0 lg:overflow-y-auto">
        <h2 className="mb-1 text-sm font-black uppercase tracking-wide text-control">Lo más importante de esta misión</h2>
        <ul className={`grid gap-3 sm:grid-cols-3 ${wide ? 'lg:grid-cols-1 lg:gap-1.5' : ''}`}>
          {cards.map((d) => (
            <li key={d.id}>
              <DiscoveryCard discovery={d} compact />
            </li>
          ))}
        </ul>
      </div>

      {wide && (
        <div className="lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:min-h-0">
          <RealClip clip={closing.clip} onMissing={() => setClipOk(false)} />
        </div>
      )}

      {!state.completed ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-astro/50 bg-card p-4 text-center">
          <p className="text-xl font-extrabold">{ASTRO.closingAsk.text}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => answer(true)}
              className="rounded-2xl bg-control px-6 py-3 text-lg font-extrabold text-space transition hover:brightness-110"
            >
              Sí, aprendí algo nuevo
            </button>
            <button
              type="button"
              onClick={() => answer(false)}
              className="rounded-2xl border-2 border-edge px-6 py-3 text-lg font-extrabold transition hover:bg-edge"
            >
              No, ya lo sabía
            </button>
          </div>
        </div>
      ) : (
        <div className="animate-pop flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-3xl border-2 border-success/60 bg-success/10 px-3 py-2.5 text-center">
          <div className="flex items-center gap-2">
            <span className={`text-3xl ${justDone ? 'trophy-win' : ''}`} aria-hidden="true">
              🏆
            </span>
            <p className="text-xl font-black leading-tight text-success">¡Misión cumplida!</p>
            <p className="flex gap-1 text-astro" aria-label={`${state.stars} de 3 estrellas`}>
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  size={20}
                  fill={n <= state.stars ? 'currentColor' : 'none'}
                  aria-hidden="true"
                  className={justDone && n <= state.stars ? 'star-win' : undefined}
                  style={{ animationDelay: `${300 + n * 250}ms` }}
                />
              ))}
            </p>
          </div>
          {/* Nada avanza solo: el estudiante mira el video, juega o vuelve al mapa cuando quiera */}
          <NextStepButton label={justDone ? 'Ir al mapa' : 'Volver al mapa'} onClick={() => navigate('/mapa')} small />
          {justDone && <Celebration />}
        </div>
      )}

      {state.completed && practice && (
        <PracticeCard title="Practica con un juego 🧩" actions={[{ id: practice.id, label: 'Jugar ahora' }]} onOpen={openMaterial}>
          Juego extra de nuestro equipo: <strong className="text-ink">{practice.title}</strong>
        </PracticeCard>
      )}
      {viewer}
    </div>
  );
}

MissionClosing.ownGuide = true;
