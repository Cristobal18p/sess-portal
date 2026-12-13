import { plainText } from '../../data/glossary';
import DiscoveryCard from './DiscoveryCard';
import GoalCard from './GoalCard';

// Columna derecha de Explora (Misiones 3 y 4): avance, el paso que sigue y la tarjeta del último descubrimiento.
// En celular el paso se muestra arriba del simulador, por eso aquí solo aparece en computadora.
export default function ExplorePanel({ discoveries, found, shown, onShow, goal, empty }) {
  const current = discoveries.find((d) => d.id === shown && found.includes(d.id));
  return (
    <aside className="flex min-w-0 flex-col gap-2.5 rounded-3xl border-2 border-edge bg-card p-3 lg:min-h-0 lg:overflow-y-auto">
      <p className="flex items-baseline justify-between">
        <span className="text-sm font-bold uppercase tracking-wide text-ink-soft">Descubrimientos</span>
        <span className="text-xl font-black leading-none">
          <span className="text-astro">{found.length}</span> / {discoveries.length}
        </span>
      </p>

      <ul className="flex justify-around gap-1" aria-label="Descubrimientos de la misión">
        {discoveries.map((d) => {
          const isFound = found.includes(d.id);
          return (
            <li key={d.id}>
              <button
                type="button"
                onClick={() => onShow(d.id)}
                disabled={!isFound}
                title={isFound ? plainText(d.title) : d.journalHint}
                aria-label={isFound ? `Ver: ${plainText(d.title)}` : `Sin descubrir: ${d.journalHint}`}
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-lg transition ${
                  shown === d.id ? 'border-control bg-space' : 'border-transparent bg-space/60 enabled:hover:border-edge'
                }`}
              >
                {isFound ? <span aria-hidden="true">{d.icon}</span> : <span className="text-sm font-black text-ink-soft">?</span>}
              </button>
            </li>
          );
        })}
      </ul>

      {goal && <GoalCard {...goal} className="hidden lg:flex" />}

      <div className="lg:min-h-56 lg:flex-1">
        {current ? (
          <DiscoveryCard key={current.id} discovery={current} fill />
        ) : (
          <p className="flex h-full items-center justify-center rounded-2xl border border-dashed border-edge p-4 text-center text-ink-soft">{empty}</p>
        )}
      </div>
    </aside>
  );
}
