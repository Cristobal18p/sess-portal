import { hourText, isDay, phaseAt } from '../../components/sims/lunar';
import MoonPhase from '../../components/sims/MoonPhase';

// Hora que resulta en Panamá según cómo está girada la Tierra
export function PanamaClock({ angle }) {
  return (
    <p className="rounded-2xl bg-card px-3 py-2 font-extrabold leading-tight">
      <span aria-hidden="true">{isDay(angle) ? '☀️' : '🌙'}</span> En Panamá: {hourText(angle)}
    </p>
  );
}

// Visor: cómo se ve la Luna desde Panamá
export function MoonViewer({ angle, red = false, compact = false }) {
  const phase = phaseAt(angle);
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-card px-2 py-1.5">
      <MoonPhase angle={angle} red={red} size={compact ? 48 : 60} label={`Así se ve la Luna desde Panamá: ${phase.name}`} />
      <p className="leading-tight">
        <span className="block text-xs font-bold uppercase tracking-wide text-ink-soft">Así la ves desde Panamá</span>
        <span className="font-extrabold">{red ? 'Luna roja (eclipse)' : phase.name}</span>
      </p>
    </div>
  );
}
