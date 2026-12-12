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
import AutoNext from '../ui/AutoNext';
import RealClip from './RealClip';
import DiscoveryCard from './DiscoveryCard';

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

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-3xl border-2 border-edge bg-card px-5 py-3">
        <AstroAvatar mood={state.completed ? 'celebrate' : 'idle'} talking={speaking} size={64} />
        <p className="flex-1 text-xl font-bold leading-snug">{recap}</p>
        <SpeakButton text={recap} />
      </div>

      <div className={clipOk ? 'grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]' : ''}>
        <div>
          <h2 className="mb-2 text-lg font-extrabold">Lo más importante de esta misión</h2>
          <ul className={`grid gap-3 sm:grid-cols-3 ${clipOk ? 'lg:grid-cols-1 lg:gap-2' : ''}`}>
            {cards.map((d) => (
              <li key={d.id}>
                <DiscoveryCard discovery={d} compact />
              </li>
            ))}
          </ul>
        </div>
        {clipOk && <RealClip clip={closing.clip} onMissing={() => setClipOk(false)} />}
      </div>

      {!state.completed ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-astro/50 bg-card p-5 text-center">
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
        <div className="animate-pop flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-3xl border-2 border-success/60 bg-success/10 p-4 text-center">
          <span className="text-5xl" aria-hidden="true">🏆</span>
          <p className="text-2xl font-black text-success">¡Misión cumplida!</p>
          <p className="flex gap-1 text-astro" aria-label={`${state.stars} de 3 estrellas`}>
            {[1, 2, 3].map((n) => (
              <Star key={n} size={28} fill={n <= state.stars ? 'currentColor' : 'none'} aria-hidden="true" />
            ))}
          </p>
          {justDone ? (
            <div className="w-full max-w-md">
              <AutoNext to="el mapa, a la siguiente parada" onGo={() => navigate('/mapa')} />
            </div>
          ) : (
            <NextStepButton label="Volver al mapa" onClick={() => navigate('/mapa')} small />
          )}
        </div>
      )}
    </div>
  );
}

MissionClosing.ownGuide = true;
