import AstroAvatar from '../astro/AstroAvatar';

// Mientras se descarga una parte de la app (una misión, el examen…)
export default function Loading({ text = 'Astro está preparando todo…' }) {
  return (
    <div className="flex h-full min-h-48 flex-col items-center justify-center gap-3 p-8 text-center" role="status">
      <AstroAvatar mood="idle" size={80} />
      <p className="text-lg font-bold text-ink-soft">{text}</p>
    </div>
  );
}
