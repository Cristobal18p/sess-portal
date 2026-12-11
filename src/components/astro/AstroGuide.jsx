import { useEffect } from 'react';
import { useSession } from '../../context/SessionContext';
import { useSpeech } from '../../hooks/useSpeech';
import AstroAvatar from './AstroAvatar';
import SpeakButton from '../ui/SpeakButton';

const MOOD_STYLES = {
  idle: 'border-control/40',
  hint: 'border-astro/60',
  celebrate: 'border-success/60',
  alert: 'border-alert/70',
};

function userHasInteracted() {
  return typeof navigator !== 'undefined' && navigator.userActivation ? navigator.userActivation.hasBeenActive : true;
}

// Astro fijo en la cabecera de cada área, con su globo de diálogo.
// Lee automáticamente cada mensaje nuevo si la voz está activada.
export default function AstroGuide({ compact = false }) {
  const { astro, progress } = useSession();
  const { speak, speaking } = useSpeech();
  const voiceOn = progress.guide.voiceOn;

  useEffect(() => {
    if (voiceOn && astro.text && userHasInteracted()) speak(astro.text);
  }, [astro.key, voiceOn]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex items-center gap-3 sm:gap-4" aria-live="polite">
      <AstroAvatar mood={astro.mood} talking={speaking} size={compact ? 64 : 92} />
      <div
        key={astro.key}
        className={`animate-pop relative flex flex-1 items-start gap-3 rounded-2xl border-2 bg-card px-4 py-3 shadow-lg ${MOOD_STYLES[astro.mood] ?? MOOD_STYLES.idle}`}
      >
        <span
          aria-hidden="true"
          className="absolute -left-2 top-6 h-4 w-4 rotate-45 border-b-2 border-l-2 bg-card"
          style={{ borderColor: 'inherit' }}
        />
        <p className={`flex-1 font-semibold leading-snug text-ink ${compact ? 'text-base' : 'text-lg'}`}>{astro.text}</p>
        <SpeakButton text={astro.text} label="Escuchar a Astro" />
      </div>
    </div>
  );
}
