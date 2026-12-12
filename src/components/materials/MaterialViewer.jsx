import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, X } from 'lucide-react';

// Ventana de un material del equipo (actividad, infografía o autoevaluación). La usan la página Materiales
// y las tarjetas "¿Quieres practicar más?" de la ruta.
// La ventana se dibuja directamente en <body> (portal) para quedar por encima del encabezado fijo:
// dentro de <main> (z-10) quedaba debajo de la barra (z-30). Ocupa la pantalla con margen y bloquea el desplazamiento de fondo.
export default function MaterialViewer({ material, onClose }) {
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
