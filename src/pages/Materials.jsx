import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, Play, X } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { ASTRO } from '../data/astroLines';
import { MATERIALS } from '../data/materialsData';
import AstroGuide from '../components/astro/AstroGuide';

// 🧩 Materiales: actividades elaboradas por el equipo en otras plataformas. Opcionales (no dan estrellas).
// Todas se abren en una ventana dentro de la app, con opción de abrirlas en otra pestaña.
// Sin voz (fuera de las misiones).

// La ventana se dibuja directamente en <body> (portal) para quedar por encima del encabezado fijo:
// dentro de <main> (z-10) quedaba debajo de la barra (z-30). Ocupa la pantalla con margen y bloquea el desplazamiento de fondo.
function Viewer({ material, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="viewer-title">
      <div className="absolute inset-0 bg-space/85" onClick={onClose} aria-hidden="true" />
      <div className="animate-pop relative flex h-[calc(100dvh-1.5rem)] max-h-[48rem] w-full max-w-5xl flex-col gap-3 rounded-3xl border-2 border-control/50 bg-card p-3 shadow-2xl sm:h-[calc(100dvh-3rem)] sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-2xl" aria-hidden="true">
            {material.emoji}
          </span>
          <h2 id="viewer-title" className="flex-1 text-xl font-extrabold">
            {material.title}
          </h2>
          <a
            href={material.link ?? material.embed ?? material.image}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-ink-soft transition hover:bg-edge hover:text-ink"
          >
            <ExternalLink size={16} aria-hidden="true" /> Abrir en otra pestaña
          </a>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 rounded-xl bg-control px-4 py-2 font-extrabold text-space transition hover:brightness-110"
          >
            <X size={18} aria-hidden="true" /> Cerrar
          </button>
        </div>
        {material.image ? (
          // Infografía propia: se ve a lo ancho y se desplaza hacia abajo dentro de la ventana
          <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-space">
            <img src={material.image} alt={material.alt} className="mx-auto w-full max-w-3xl" />
          </div>
        ) : (
          <>
            <iframe
              src={material.embed}
              title={material.title}
              className="w-full flex-1 rounded-2xl border-0 bg-white"
              allow="fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
            <p className="text-center text-sm text-ink-soft">¿No carga? Revisa tu conexión a Internet o ábrelo en otra pestaña.</p>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default function Materials() {
  const { setAstro } = useSession();
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    setAstro('idle', ASTRO.materialsIntro);
  }, [setAstro]);

  return (
    <div className="space-y-8">
      <AstroGuide />
      <div>
        <h1 className="text-3xl font-black">Nuestros materiales 🧩</h1>
        <p className="mt-1 text-lg text-ink-soft">
          Juegos y actividades extra que preparó nuestro equipo. Son opcionales: úsalos para practicar cuando quieras.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MATERIALS.map((m) => (
          <li key={m.id} className="flex flex-col gap-2 rounded-3xl border border-edge bg-card p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="text-4xl" aria-hidden="true">
                {m.emoji}
              </span>
              <span className="rounded-full bg-space px-3 py-1 text-xs font-bold text-control">{m.when}</span>
            </div>
            <h2 className="text-xl font-extrabold leading-tight">{m.title}</h2>
            <p className="flex-1 text-ink-soft">{m.text}</p>
            <button
              type="button"
              onClick={() => setOpen(m)}
              className="mt-1 flex items-center justify-center gap-2 rounded-2xl bg-control px-4 py-3 text-lg font-extrabold text-space transition hover:brightness-110"
            >
              <Play size={20} aria-hidden="true" /> Abrir
            </button>
          </li>
        ))}
      </ul>

      {open && <Viewer material={open} onClose={close} />}
    </div>
  );
}
