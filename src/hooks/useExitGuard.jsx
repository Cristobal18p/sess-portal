import { useEffect } from 'react';
import { useBlocker } from 'react-router';
import ExitConfirmModal from '../components/ui/ExitConfirmModal';
import { ASTRO } from '../data/astroLines';

// Protege un avance que no se guarda (examen en curso, nivel a medias).
// - Recargar o cerrar la pestaña: diálogo nativo del navegador (beforeunload).
// - Salir con la navegación interna: modal de Astro.
// Devuelve el modal, que el componente debe renderizar.
export function useExitGuard(when, message = ASTRO.exitWarning.text) {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => when && currentLocation.pathname !== nextLocation.pathname);

  useEffect(() => {
    if (!when) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [when]);

  return (
    <ExitConfirmModal
      open={blocker.state === 'blocked'}
      autoSpeak
      message={message}
      onStay={() => blocker.reset?.()}
      onLeave={() => blocker.proceed?.()}
    />
  );
}
