import { useCallback } from 'react';
import { useSession } from '../context/SessionContext';
import { useSpeech } from './useSpeech';

// Para pantallas donde Astro habla desde su propio panel (Despegue, Cierre) en lugar del globo general.
// Lee en voz alta si la voz está activada y el estudiante ya interactuó con la página.
export function useNarration() {
  const { progress } = useSession();
  const { speak, speaking } = useSpeech();
  const voiceOn = progress.guide.voiceOn;

  const narrate = useCallback(
    (text) => {
      const active = navigator.userActivation ? navigator.userActivation.hasBeenActive : true;
      if (voiceOn && active) speak(text);
    },
    [voiceOn, speak],
  );

  return { narrate, speaking };
}
