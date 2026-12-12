import { useEffect, useState } from 'react';
import { useSession } from '../../context/SessionContext';
import { useSpeech } from '../../hooks/useSpeech';
import AstroAvatar from './AstroAvatar';
import SpeakButton from '../ui/SpeakButton';
import RichText from '../ui/RichText';
import { POPUP_MOODS } from './AstroPopup';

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
// autoSpeak: lee solo cada mensaje nuevo (únicamente dentro de las misiones, si la voz está activada).
// Fuera de las misiones Astro no habla: no hay lectura ni botón 🔊.
// withPopup: los errores y las ayudas los dice Astro junto al juego (AstroPopup); la barra se queda
// con la instrucción y las felicitaciones, para no repetir el mismo texto en dos lugares. La voz lee todo.
export default function AstroGuide({ compact = false, autoSpeak = false, withPopup = false }) {
  const { astro: latest, progress } = useSession();
  const { speak, speaking } = useSpeech();
  const voiceOn = progress.guide.voiceOn;
  const [barLine, setBarLine] = useState(latest);

  useEffect(() => {
    if (autoSpeak && voiceOn && latest.text && userHasInteracted()) speak(latest.text);
    if (!withPopup || !POPUP_MOODS.has(latest.mood)) setBarLine(latest);
  }, [latest.key, voiceOn, autoSpeak]); // eslint-disable-line react-hooks/exhaustive-deps

  const astro = withPopup ? barLine : latest;

  return (
    <div className="flex items-center gap-3 sm:gap-4" aria-live="polite">
      <AstroAvatar mood={astro.mood} talking={speaking} size={compact ? 52 : 92} />
      <div
        key={astro.key}
        className={`animate-pop relative flex flex-1 items-center gap-3 rounded-2xl border-2 bg-card px-4 ${compact ? 'py-2' : 'py-3'} shadow-lg ${MOOD_STYLES[astro.mood] ?? MOOD_STYLES.idle}`}
      >
        <span
          aria-hidden="true"
          className="absolute -left-2 top-6 h-4 w-4 rotate-45 border-b-2 border-l-2 bg-card"
          style={{ borderColor: 'inherit' }}
        />
        <p className={`flex-1 font-semibold leading-snug text-ink ${compact ? 'text-base' : 'text-lg'}`}>
          <RichText text={astro.text} />
        </p>
        {autoSpeak && <SpeakButton text={astro.text} label="Escuchar a Astro" />}
      </div>
    </div>
  );
}
