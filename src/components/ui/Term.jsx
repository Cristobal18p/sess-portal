import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { GLOSSARY } from '../../data/glossary';
import SpeakButton from './SpeakButton';

const WIDTH = 272;

// Palabra con definición: subrayada con puntos; al tocarla abre una burbuja con dibujo, una línea y 🔊.
export default function Term({ id, children }) {
  const entry = GLOSSARY[id];
  const btnRef = useRef(null);
  const [pos, setPos] = useState(null);

  useEffect(() => {
    if (!pos) return undefined;
    const close = () => setPos(null);
    const onKey = (e) => e.key === 'Escape' && close();
    const onDown = (e) => {
      if (!e.target.closest?.('[data-term-bubble]') && e.target !== btnRef.current) close();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [pos]);

  if (!entry) return children ?? null;

  const toggle = (e) => {
    e.stopPropagation();
    if (pos) {
      setPos(null);
      return;
    }
    const r = btnRef.current.getBoundingClientRect();
    const left = Math.min(Math.max(8, r.left + r.width / 2 - WIDTH / 2), window.innerWidth - WIDTH - 8);
    const below = r.bottom + 170 < window.innerHeight;
    setPos(below ? { left, top: r.bottom + 8 } : { left, bottom: window.innerHeight - r.top + 8 });
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={toggle}
        aria-expanded={!!pos}
        className="cursor-help rounded font-[inherit] text-[inherit] underline decoration-astro decoration-dotted decoration-2 underline-offset-4 hover:text-astro"
      >
        {children ?? entry.word}
      </button>
      {pos &&
        createPortal(
          <div
            data-term-bubble
            role="dialog"
            aria-label={`Qué significa ${entry.word}`}
            className="animate-pop fixed z-50 rounded-2xl border-2 border-astro/60 bg-card p-3 text-left text-base font-normal text-ink shadow-2xl"
            style={{ width: WIDTH, ...pos }}
          >
            <div className="flex items-center gap-2">
              <span className="text-3xl" aria-hidden="true">{entry.icon}</span>
              <p className="flex-1 text-lg font-extrabold text-astro">{entry.word}</p>
              <SpeakButton text={`${entry.word}. ${entry.text}`} size="sm" />
              <button
                type="button"
                onClick={() => setPos(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft hover:bg-edge hover:text-ink"
                aria-label="Cerrar"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1.5 leading-snug">{entry.text}</p>
          </div>,
          document.body,
        )}
    </>
  );
}
