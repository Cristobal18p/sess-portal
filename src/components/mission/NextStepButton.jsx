// Un solo botón grande que dice qué viene. Aparece cuando el paso actual está terminado.
export default function NextStepButton({ label, onClick, disabled = false, hint, small = false }) {
  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`rounded-2xl font-black transition ${small ? 'px-5 py-2.5 text-lg' : 'px-7 py-4 text-xl'} ${
          disabled ? 'cursor-not-allowed bg-card text-ink-soft' : 'animate-glow bg-control text-space hover:brightness-110'
        }`}
      >
        {label} →
      </button>
      {disabled && hint && <p className="text-sm text-ink-soft">{hint}</p>}
    </div>
  );
}
