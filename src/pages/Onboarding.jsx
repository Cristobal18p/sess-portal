import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useSession } from '../context/SessionContext';
import { useSpeech } from '../hooks/useSpeech';
import { ONBOARDING } from '../data/astroLines';
import AstroAvatar from '../components/astro/AstroAvatar';
import SpeakButton from '../components/ui/SpeakButton';

const VOICE_QUESTION = '¿Quieres que te lea todo en voz alta?';

export default function Onboarding() {
  const navigate = useNavigate();
  const { dispatch, progress } = useSession();
  const { speak, speaking, hasSpanish, supported } = useSpeech();
  const [index, setIndex] = useState(0);
  const isVoiceStep = index === ONBOARDING.length;
  const slide = ONBOARDING[index];
  const line = isVoiceStep ? VOICE_QUESTION : `${slide.title}. ${slide.text}`;

  // Leer cada pantalla (la persona ya hizo clic en ¡Comenzar!, así que el audio está permitido)
  useEffect(() => {
    if (progress.guide.voiceOn) speak(line);
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = (voiceOn) => {
    dispatch({ type: 'SET_VOICE', on: voiceOn });
    dispatch({ type: 'FINISH_ONBOARDING' });
    navigate('/mapa');
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="animate-pop rounded-3xl border border-edge bg-card p-8 text-center shadow-xl" key={index}>
        <div className="mx-auto mb-4 w-fit">
          <AstroAvatar mood={index === ONBOARDING.length - 1 ? 'celebrate' : 'idle'} talking={speaking} size={170} />
        </div>

        {!isVoiceStep ? (
          <>
            <p className="text-5xl" aria-hidden="true">{slide.emoji}</p>
            <h1 className="mt-3 text-3xl font-black">{slide.title}</h1>
            <p className="mx-auto mt-2 max-w-md text-xl text-ink-soft">{slide.text}</p>
            <div className="mt-4 flex justify-center">
              <SpeakButton text={line} />
            </div>
          </>
        ) : (
          <>
            <p className="text-5xl" aria-hidden="true">🔊</p>
            <h1 className="mt-3 text-3xl font-black">{VOICE_QUESTION}</h1>
            {supported && !hasSpanish && (
              <p className="mx-auto mt-2 max-w-md text-ink-soft">
                Esta computadora no tiene voz en español. Prueba con Chrome o Edge.
              </p>
            )}
          </>
        )}

        {/* Puntos de avance */}
        <div className="mt-6 flex justify-center gap-2" aria-hidden="true">
          {[...ONBOARDING, null].map((_, i) => (
            <span key={i} className={`h-2.5 rounded-full transition-all ${i === index ? 'w-8 bg-control' : 'w-2.5 bg-edge'}`} />
          ))}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {!isVoiceStep ? (
            <>
              <button
                type="button"
                onClick={() => setIndex((i) => i + 1)}
                className="rounded-2xl bg-control px-7 py-3 text-xl font-extrabold text-space transition hover:brightness-110"
              >
                Siguiente →
              </button>
              <button
                type="button"
                onClick={() => setIndex(ONBOARDING.length)}
                className="rounded-2xl border-2 border-edge px-5 py-3 text-lg font-bold text-ink-soft transition hover:bg-edge"
              >
                Ya sé, ¡vamos!
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => finish(true)}
                className="rounded-2xl bg-control px-7 py-3 text-xl font-extrabold text-space transition hover:brightness-110"
              >
                Sí, léeme 🔊
              </button>
              <button
                type="button"
                onClick={() => finish(false)}
                className="rounded-2xl border-2 border-edge px-5 py-3 text-lg font-bold text-ink-soft transition hover:bg-edge"
              >
                No, gracias
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
