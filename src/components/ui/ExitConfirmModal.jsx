import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import AstroAvatar from '../astro/AstroAvatar';
import { speak } from '../../hooks/useSpeech';
import { useSession } from '../../context/SessionContext';

// Aviso de Astro antes de salir y perder un avance que no se guarda.
// Se dibuja en <body> (portal) para quedar por encima del encabezado fijo.
export default function ExitConfirmModal({ open, message, onStay, onLeave, stayLabel = 'Seguir aquí', leaveLabel = 'Salir', autoSpeak = false }) {
  const stayRef = useRef(null);
  const { progress } = useSession();

  useEffect(() => {
    if (!open) return;
    stayRef.current?.focus();
    if (autoSpeak && progress.guide.voiceOn) speak(message);
  }, [open, message, progress.guide.voiceOn, autoSpeak]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-labelledby="exit-msg">
      <div className="absolute inset-0 bg-space/80" />
      <div className="animate-pop relative w-full max-w-md rounded-3xl border-2 border-alert/70 bg-card p-6 text-center shadow-2xl">
        <div className="mx-auto mb-3 w-fit">
          <AstroAvatar mood="alert" size={88} />
        </div>
        <p id="exit-msg" className="mb-5 text-xl font-bold">
          {message}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            ref={stayRef}
            type="button"
            onClick={onStay}
            className="rounded-2xl bg-control px-5 py-3 text-lg font-extrabold text-space transition hover:brightness-110"
          >
            {stayLabel}
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="rounded-2xl border-2 border-edge px-5 py-3 text-lg font-bold text-ink-soft transition hover:bg-edge"
          >
            {leaveLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
