import { Check, Lock } from 'lucide-react';
import { MISSION_STEPS } from '../../data/routeData';

// Franja de los 4 pasos de una misión. Los pasos alcanzados se pueden revisar; los siguientes están cerrados.
export default function StepPath({ active, reached, completed, teacherMode, onSelect, color }) {
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Pasos de la misión">
      {MISSION_STEPS.map((step) => {
        const done = completed || step.number < reached;
        const open = teacherMode || completed || step.number <= reached;
        const isActive = step.number === active;
        return (
          <li key={step.key}>
            <button
              type="button"
              onClick={() => onSelect(step.number, open)}
              aria-current={isActive ? 'step' : undefined}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl border-2 px-2 py-2.5 font-extrabold transition ${
                isActive ? 'bg-space text-ink' : open ? 'bg-card text-ink-soft hover:text-ink' : 'bg-card/50 text-ink-soft/60'
              }`}
              style={{ borderColor: isActive ? color : 'var(--color-edge)' }}
            >
              <span className="text-xl" aria-hidden="true">{step.emoji}</span>
              <span className="hidden sm:inline">{step.title}</span>
              <span className="sr-only sm:hidden">{step.title}</span>
              {done && <Check size={16} className="text-success" aria-label="hecho" />}
              {!open && <Lock size={14} aria-label="cerrado" />}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
