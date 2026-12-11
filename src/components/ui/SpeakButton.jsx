import { Volume2 } from 'lucide-react';
import { useSpeech } from '../../hooks/useSpeech';

// Botón 🔊: lee en voz alta el texto que recibe. Funciona aunque la voz automática esté apagada.
export default function SpeakButton({ text, label = 'Escuchar', size = 'md', className = '' }) {
  const { speak, supported } = useSpeech();
  if (!supported) return null;
  const dims = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speak(text);
      }}
      className={`inline-flex ${dims} shrink-0 items-center justify-center rounded-full bg-control/15 text-control transition hover:bg-control/30 ${className}`}
      aria-label={label}
      title={label}
    >
      <Volume2 size={size === 'sm' ? 16 : 20} aria-hidden="true" />
    </button>
  );
}
