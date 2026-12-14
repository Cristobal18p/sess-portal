import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import AstroAvatar from './AstroAvatar';
import RichText from '../ui/RichText';
import { plainText } from '../../data/glossary';

// Astro aparece junto al juego cuando el estudiante se equivoca (alert) o necesita ayuda (hint).
// Se va solo después de unos segundos, con el siguiente toque o con la X.
// Los toques pasan a través del globo: nunca bloquea lo que hay debajo.
// En celular sale arriba, para no tapar los botones de seguir, que quedan al final de la página.
export const POPUP_MOODS = new Set(['alert', 'hint']);
const GRACE_MS = 1200; // un toque justo al aparecer no lo cierra (para que alcance a verlo)
const readTime = (text) => Math.min(14000, Math.max(6000, text.length * 85));

const LOOK = {
  alert: { label: '¡Ups! Mira por qué', border: 'border-alert', tag: 'text-alert' },
  hint: { label: 'Una ayuda', border: 'border-astro', tag: 'text-astro' },
};

export default function AstroPopup() {
  const { astro } = useSession();
  const [shown, setShown] = useState(null); // { text, mood, key }
  const since = useRef(0);

  // Cada mensaje nuevo de error o de ayuda lo hace aparecer; cualquier otro (por ejemplo, un acierto) lo esconde
  useEffect(() => {
    if (POPUP_MOODS.has(astro.mood) && astro.text) {
      since.current = Date.now();
      setShown({ text: astro.text, mood: astro.mood, key: astro.key });
    } else {
      setShown(null);
    }
  }, [astro.key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!shown) return undefined;
    const timer = window.setTimeout(() => setShown(null), readTime(shown.text));
    const onTap = () => {
      if (Date.now() - since.current > GRACE_MS) setShown(null);
    };
    const onKey = (e) => e.key === 'Escape' && setShown(null);
    window.addEventListener('pointerdown', onTap);
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', onTap);
      window.removeEventListener('keydown', onKey);
    };
  }, [shown]);

  const look = shown && LOOK[shown.mood];

  // Portal al body: así queda fijo en la esquina de la pantalla aunque algún contenedor esté animado
  const bubble = shown && createPortal(
    <div
      key={shown.key}
      className="astro-popup pointer-events-none fixed right-3 top-16 z-40 flex max-w-[min(26rem,calc(100vw-1.5rem))] items-end gap-1 sm:bottom-5 sm:right-5 sm:top-auto"
      aria-hidden="true"
    >
      <div className={`relative mb-10 rounded-3xl border-[3px] bg-card py-3 pl-4 pr-9 shadow-2xl shadow-black/50 ${look.border}`}>
        <p className={`text-xs font-black uppercase tracking-wide ${look.tag}`}>{look.label}</p>
        <p className="text-lg font-bold leading-snug">
          <RichText text={shown.text} />
        </p>
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setShown(null)}
          className="pointer-events-auto absolute right-2 top-2 rounded-lg p-1 text-ink-soft hover:bg-edge hover:text-ink"
          aria-label="Cerrar"
        >
          <X size={18} aria-hidden="true" />
        </button>
        <span aria-hidden="true" className={`absolute -right-2 bottom-5 h-4 w-4 rotate-45 border-r-[3px] border-t-[3px] bg-card ${look.border}`} />
      </div>
      <AstroAvatar mood={shown.mood} talking size={84} className="astro-popup-avatar shrink-0 drop-shadow-xl" />
    </div>,
    document.body,
  );

  // El globo es solo visual; los lectores de pantalla reciben el mismo mensaje desde esta línea oculta
  return (
    <>
      <p className="sr-only" aria-live="polite">
        {shown ? plainText(shown.text) : ''}
      </p>
      {bubble}
    </>
  );
}
