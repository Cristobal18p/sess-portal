import { useEffect, useState } from 'react';
import { useSession } from '../../context/SessionContext';
import { MISSIONS } from '../../data/missionsData';
import { STOP_BY_ID } from '../../data/routeData';
import AstroAvatar from '../astro/AstroAvatar';
import SpeakButton from '../ui/SpeakButton';
import { useNarration } from '../../hooks/useNarration';
import NextStepButton from './NextStepButton';

// Paso 1 · Despegue: Astro cuenta una historia corta (3 escenas) y hace una pregunta de curiosidad.
export default function MissionLaunch({ missionId, goNext }) {
  const { story, curiosity } = MISSIONS[missionId];
  const stop = STOP_BY_ID[missionId];
  const { progress, dispatch, setAstro } = useSession();
  const answer = progress.missions[missionId].curiosity;
  const [scene, setScene] = useState(answer ? story.frames.length : 0);
  const [imageOk, setImageOk] = useState(true);
  const asking = scene >= story.frames.length;
  const { narrate, speaking } = useNarration();

  useEffect(() => {
    if (!asking) narrate(story.frames[scene].text);
    else if (!answer) narrate(curiosity.question);
    setAstro('idle', asking ? curiosity.question : story.frames[Math.min(scene, story.frames.length - 1)].text);
  }, [scene]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (option) => {
    if (answer) return;
    dispatch({ type: 'SET_CURIOSITY', missionId, answer: option.id });
    narrate(curiosity.reply.text);
  };

  return (
    <div className="grid items-start gap-5 lg:h-full lg:grid-cols-[3fr_2fr] lg:items-center">
        <figure className="relative overflow-hidden rounded-3xl border-2 border-edge bg-card">
          {imageOk ? (
            <img
              src={story.image}
              alt={story.imageAlt}
              onError={() => setImageOk(false)}
              className="aspect-video w-full object-cover"
            />
          ) : (
            <div
              role="img"
              aria-label={story.imageAlt}
              className="flex aspect-video w-full items-center justify-center text-7xl"
              style={{ background: `radial-gradient(circle at 70% 30%, ${stop.color}55, transparent 60%), #0F172A` }}
            >
              {stop.emoji}
            </div>
          )}
          {!asking && (
            <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2 bg-gradient-to-t from-space/80 to-transparent pb-3 pt-6">
              {story.frames.map((f, i) => (
                <span key={f.id} className={`h-2.5 rounded-full transition-all ${i === scene ? 'w-7 bg-astro' : 'w-2.5 bg-ink/40'}`} />
              ))}
            </div>
          )}
        </figure>

        <div className="rounded-3xl border-2 border-edge bg-card p-6">
          <div className="mb-4 flex items-center gap-3">
            <AstroAvatar mood={answer && asking ? 'celebrate' : asking ? 'hint' : 'idle'} talking={speaking} size={84} />
            <p className="text-sm font-bold uppercase tracking-wide text-ink-soft">
              {asking ? 'Antes de explorar…' : `Escena ${scene + 1} de ${story.frames.length}`}
            </p>
          </div>
          {!asking ? (
            <div className="flex flex-col items-start gap-4">
              <div className="flex w-full items-start gap-3">
                <p className="flex-1 text-2xl font-bold leading-snug">{story.frames[scene].text}</p>
                <SpeakButton text={story.frames[scene].text} />
              </div>
              <div className="flex w-full justify-end">
                <NextStepButton
                  label={scene === story.frames.length - 1 ? 'Responder' : 'Siguiente'}
                  onClick={() => setScene((s) => s + 1)}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <p className="flex-1 text-xl font-extrabold leading-snug">{curiosity.question}</p>
                <SpeakButton text={curiosity.question} />
              </div>
              <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label={curiosity.question}>
                {curiosity.options.map((o) => {
                  const picked = answer === o.id;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      role="radio"
                      aria-checked={picked}
                      disabled={Boolean(answer) && !picked}
                      onClick={() => choose(o)}
                      className={`rounded-2xl border-2 py-4 text-3xl font-black transition ${
                        picked
                          ? 'border-astro bg-astro/15 text-astro'
                          : 'border-edge bg-space hover:border-control disabled:opacity-40'
                      }`}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
              <p className={`text-sm ${answer ? 'font-bold text-success' : 'text-ink-soft'}`}>
                {answer ? curiosity.reply.text : 'No hay respuesta mala: es tu idea antes de explorar.'}
              </p>
              {answer && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button type="button" onClick={() => setScene(0)} className="font-bold text-control hover:underline">
                    Ver la historia otra vez
                  </button>
                  <NextStepButton label="¡A explorar!" onClick={goNext} />
                </div>
              )}
            </div>
          )}
        </div>
    </div>
  );
}

MissionLaunch.ownGuide = true;
