import { Play } from 'lucide-react';
import OptionalTag from '../ui/OptionalTag';

// Recurso adicional dentro de la ruta (juego, infografía o encuesta del equipo). Siempre va marcado como opcional y con
// estilo secundario (borde punteado, botón sin relleno), para que el botón principal del paso siga siendo el de la ruta.
// actions: [{ id, label }] → onOpen(id)
export default function PracticeCard({ title, children, actions, onOpen }) {
  return (
    <section className="flex w-full flex-wrap items-center gap-x-5 gap-y-2 rounded-3xl border-2 border-dashed border-edge bg-card/60 px-4 py-2.5 text-left">
      <div className="min-w-[14rem] flex-1">
        <h2 className="flex flex-wrap items-center gap-x-2 gap-y-1 text-lg font-extrabold">
          <OptionalTag /> {title}
        </h2>
        <p className="text-ink-soft">{children}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {actions.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => onOpen(a.id)}
            className="flex items-center gap-2 rounded-2xl border-2 border-control px-4 py-2 font-extrabold text-control transition hover:bg-control/10"
          >
            <Play size={18} aria-hidden="true" /> {a.label}
          </button>
        ))}
      </div>
    </section>
  );
}
