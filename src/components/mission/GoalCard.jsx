import RichText from '../ui/RichText';
import SpeakButton from '../ui/SpeakButton';

// Qué hacer ahora en Explora: una sola instrucción a la vez, siempre a la vista.
export default function GoalCard({ number, total, text, className = '' }) {
  return (
    <div key={text} className={`animate-pop flex items-center gap-2.5 rounded-2xl border-2 border-astro/70 bg-astro/10 px-3 py-2 ${className}`}>
      <span className="text-2xl" aria-hidden="true">
        🎯
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-black uppercase tracking-wide text-astro">
          Paso {number} de {total}
        </p>
        <p className="font-extrabold leading-snug">
          <RichText text={text} />
        </p>
      </div>
      <SpeakButton text={text} size="sm" label="Escuchar qué hacer" />
    </div>
  );
}
