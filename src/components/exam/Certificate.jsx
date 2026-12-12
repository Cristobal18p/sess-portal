import { useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { TOTAL_STARS } from '../../data/routeData';
import AstroAvatar from '../astro/AstroAvatar';
import { cleanName, downloadCertificate } from '../../lib/certificatePdf';

const FEELINGS = [
  { id: 'great', emoji: '😀', label: '¡Me encantó!' },
  { id: 'ok', emoji: '🙂', label: 'Estuvo bien' },
  { id: 'hard', emoji: '😕', label: 'Me costó' },
];
const FEELING_REPLY = {
  great: '¡Qué bueno! Sigue mirando el cielo.',
  ok: '¡Bien! Cada misión te hizo un mejor explorador.',
  hard: 'Lo lograste aunque costó: eso es ser explorador.',
};

// Certificado: autoevaluación (no se guarda) → nombre (no se guarda) → PDF.
// Solo se muestra con la ruta completa, así que siempre lleva las 12 estrellas.
export default function Certificate({ score, onSaved }) {
  const [feeling, setFeeling] = useState(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const astroRef = useRef(null);
  const finalName = name.trim();

  const download = async (e) => {
    e.preventDefault();
    if (!finalName || busy) return;
    setBusy(true);
    try {
      await downloadCertificate({ name: finalName, score, stars: TOTAL_STARS, astroSvg: astroRef.current?.querySelector('svg') });
      setSaved(true);
      onSaved?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="animate-pop flex flex-col gap-3 rounded-3xl border-2 border-astro/60 bg-card p-5" aria-label="Tu certificado">
      <div className="flex items-center gap-3">
        <span ref={astroRef}>
          <AstroAvatar mood="celebrate" size={64} />
        </span>
        <h2 className="text-2xl font-black">🏅 ¡Ganaste tu certificado!</h2>
      </div>

      <fieldset>
        <legend className="mb-2 text-lg font-bold">1. ¿Cómo te sentiste en esta aventura?</legend>
        <div className="flex flex-wrap gap-2">
          {FEELINGS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFeeling(f.id)}
              aria-pressed={feeling === f.id}
              className={`flex items-center gap-2 rounded-2xl border-2 px-4 py-2 text-lg font-bold transition ${
                feeling === f.id ? 'border-control bg-control/15' : 'border-edge bg-space hover:border-ink-soft'
              }`}
            >
              <span className="text-3xl" aria-hidden="true">
                {f.emoji}
              </span>
              {f.label}
            </button>
          ))}
        </div>
        {feeling && <p className="mt-2 font-semibold text-astro">{FEELING_REPLY[feeling]}</p>}
      </fieldset>

      {feeling && (
        <form onSubmit={download} className="animate-pop flex flex-col gap-2">
          <label htmlFor="cert-name" className="text-lg font-bold">
            2. Escribe tu nombre como quieres que aparezca
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="cert-name"
              type="text"
              value={name}
              onChange={(e) => setName(cleanName(e.target.value))}
              maxLength={35}
              autoComplete="off"
              placeholder="Tu nombre"
              className="min-w-0 flex-1 rounded-2xl border-2 border-edge bg-space px-4 py-3 text-xl font-bold text-ink placeholder:text-ink-soft focus:border-control focus:outline-none"
            />
            <button
              type="submit"
              disabled={!finalName || busy}
              className="inline-flex items-center gap-2 rounded-2xl bg-control px-6 py-3 text-lg font-black text-space hover:brightness-110 disabled:opacity-40"
            >
              <Download size={20} aria-hidden="true" /> {busy ? 'Preparando…' : 'Descargar certificado'}
            </button>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="text-sm text-ink-soft">Tu nombre no se guarda: solo se usa para crear el PDF.</p>
            {saved && <p className="font-bold text-success">¡Listo! Revisa tus descargas. 🚀</p>}
          </div>
        </form>
      )}
    </section>
  );
}
