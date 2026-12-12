import { RotateCcw, RotateCw } from 'lucide-react';
import { hourText, isDay, phaseAt } from '../../components/sims/lunar';
import MoonPhase from '../../components/sims/MoonPhase';

// Botones para girar la Tierra (adelante = sentido real, antihorario) y la hora que resulta en Panamá.
export function EarthControls({ angle, onSpin, disabled = false, ring = false }) {
  const day = isDay(angle);
  return (
    <div className={`flex flex-wrap items-center gap-2 rounded-2xl bg-card px-2 py-1.5 ${ring ? 'animate-ring' : ''}`}>
      <span className="px-1 text-sm font-bold uppercase tracking-wide text-ink-soft">Tierra</span>
      <button
        type="button"
        onClick={() => onSpin(-30)}
        disabled={disabled}
        className="inline-flex items-center gap-1.5 rounded-xl border-2 border-edge bg-space px-3 py-1.5 font-extrabold hover:border-control disabled:opacity-40"
        aria-label="Regresar la Tierra 2 horas"
      >
        <RotateCw size={18} aria-hidden="true" /> Regresar
      </button>
      <button
        type="button"
        data-demo="spin"
        onClick={() => onSpin(30)}
        disabled={disabled}
        className="inline-flex items-center gap-1.5 rounded-xl border-2 border-control bg-control/15 px-3 py-1.5 font-extrabold text-control hover:bg-control/25 disabled:opacity-40"
        aria-label="Girar la Tierra 2 horas"
      >
        <RotateCcw size={18} aria-hidden="true" /> Girar
      </button>
      <p className="px-1 font-extrabold" aria-live="polite">
        <span aria-hidden="true">{day ? '☀️' : '🌙'}</span> En Panamá: {hourText(angle)}
      </p>
    </div>
  );
}

// Visor: cómo se ve la Luna desde Panamá
export function MoonViewer({ angle, red = false, compact = false }) {
  const phase = phaseAt(angle);
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-card px-2 py-1.5">
      <MoonPhase angle={angle} red={red} size={compact ? 44 : 56} label={`Así se ve la Luna desde Panamá: ${phase.name}`} />
      <p className="leading-tight">
        <span className="block text-xs font-bold uppercase tracking-wide text-ink-soft">Así la ves desde Panamá</span>
        <span className="font-extrabold">{red ? 'Luna roja (eclipse)' : phase.name}</span>
      </p>
    </div>
  );
}

// Botones para mover la Luna en su órbita (además de arrastrarla)
export function MoonButtons({ angle, onMove }) {
  return (
    <div className="flex items-center gap-1.5 rounded-2xl bg-card px-2 py-1.5">
      <span className="px-1 text-sm font-bold uppercase tracking-wide text-ink-soft">Luna</span>
      <button
        type="button"
        onClick={() => onMove(angle - 15)}
        className="rounded-xl border-2 border-edge bg-space p-1.5 hover:border-control"
        aria-label="Mover la Luna hacia atrás"
      >
        <RotateCw size={18} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onMove(angle + 15)}
        className="rounded-xl border-2 border-edge bg-space p-1.5 hover:border-control"
        aria-label="Mover la Luna hacia adelante"
      >
        <RotateCcw size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
