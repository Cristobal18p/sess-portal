import { useEffect } from 'react';
import { Check, Play } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { ASTRO } from '../data/astroLines';
import { CURIOUS_BADGE, MATERIALS, TOTAL_MATERIALS, countOpened } from '../data/materialsData';
import { useMaterialViewer } from '../hooks/useMaterialViewer';
import AstroGuide from '../components/astro/AstroGuide';
import OptionalTag from '../components/ui/OptionalTag';

// 🧩 Materiales: actividades elaboradas por el equipo en otras plataformas. Opcionales (no dan estrellas).
// Todas se abren en una ventana dentro de la app, con opción de abrirlas en otra pestaña.
// Sin voz (fuera de las misiones). Astro presenta la página (por eso no lleva subtítulo). Abrir los 7 da la insignia "Explorador curioso" (ver useMaterialViewer).

export default function Materials() {
  const { setAstro } = useSession();
  const { openMaterial, viewer, opened } = useMaterialViewer();
  const count = countOpened(opened);
  const badge = count === TOTAL_MATERIALS;

  useEffect(() => {
    setAstro('idle', ASTRO.materialsIntro);
  }, [setAstro]);

  return (
    // Compacta: título y progreso en una fila y tarjetas en 4 columnas, para verlo todo sin desplazarse en pantallas grandes
    <div className="space-y-4">
      <AstroGuide />
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-[20rem]">
          <h1 className="flex flex-wrap items-center gap-3 text-3xl font-black">
            Nuestros materiales 🧩 <OptionalTag />
          </h1>
          <p className="mt-1 text-ink-soft">Recursos adicionales por si deseas descubrir más. La ruta no depende de ellos.</p>
        </div>

        <div className="flex flex-1 basis-[22rem] flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-edge bg-card px-4 py-3 lg:max-w-md">
          <p className="font-bold">
            {badge ? (
              <span className="text-success">
                {CURIOUS_BADGE.emoji} ¡Ganaste la insignia {CURIOUS_BADGE.title}!
              </span>
            ) : (
              <>
                Has explorado{' '}
                <span className="text-control">
                  {count} de {TOTAL_MATERIALS}
                </span>{' '}
                materiales
              </>
            )}
          </p>
          <div
            className="h-2.5 min-w-[8rem] flex-1 overflow-hidden rounded-full bg-space"
            role="progressbar"
            aria-label="Materiales explorados"
            aria-valuemin={0}
            aria-valuemax={TOTAL_MATERIALS}
            aria-valuenow={count}
          >
            <div
              className={`h-full rounded-full transition-all ${badge ? 'bg-success' : 'bg-control'}`}
              style={{ width: `${(count / TOTAL_MATERIALS) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {MATERIALS.map((m) => (
          <li key={m.id} className="relative flex flex-col gap-2 rounded-3xl border border-edge bg-card p-4">
            {opened.includes(m.id) && (
              <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-xs font-bold text-success">
                <Check size={14} aria-hidden="true" /> Abierto
              </span>
            )}
            <h2 className={`flex items-center gap-2 text-lg font-extrabold leading-tight ${opened.includes(m.id) ? 'pr-20' : ''}`}>
              <span className="text-3xl" aria-hidden="true">
                {m.emoji}
              </span>
              {m.title}
            </h2>
            <p className="flex-1 leading-snug text-ink-soft">{m.text}</p>
            <div className="flex items-center justify-between gap-2">
              <span className="min-w-0 rounded-xl bg-space px-2.5 py-1 text-xs font-bold leading-tight text-control">{m.when}</span>
              <button
                type="button"
                onClick={() => openMaterial(m.id)}
                className="flex shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-control px-4 py-2 text-lg font-extrabold text-space transition hover:brightness-110"
              >
                <Play size={18} aria-hidden="true" /> Abrir
              </button>
            </div>
          </li>
        ))}
      </ul>

      {viewer}
    </div>
  );
}
