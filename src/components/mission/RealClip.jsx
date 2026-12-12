import { useState } from 'react';
import { Clapperboard } from 'lucide-react';
import AstroAvatar from '../astro/AstroAvatar';
import SpeakButton from '../ui/SpeakButton';

// "Así se ve de verdad": video corto de la NASA en el Cierre de cada misión.
// Se ve desde su enlace en images.nasa.gov (no se descarga al proyecto). Arranca en el momento más interesante
// (start), pero el niño puede verlo completo, adelantarlo o volver atrás.
// Sin sonido y sin reproducción automática: el niño toca ▶️. Subtítulos en español y explicación de Astro con 🔊.
// Si el enlace falla (sin internet) o el video es demasiado largo, el clip no se muestra y el Cierre se ve como antes.
const MAX_CLIP_SECONDS = 150; // 2 min 30 s: nada de videos largos

const mmss = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

export default function RealClip({ clip, onMissing }) {
  const [missing, setMissing] = useState(false);
  const [duration, setDuration] = useState(null);
  if (!clip || missing) return null;

  const hide = () => {
    setMissing(true);
    onMissing?.();
  };

  const onMeta = (e) => {
    const d = e.currentTarget.duration;
    if (Number.isFinite(d) && d > MAX_CLIP_SECONDS) hide();
    else if (Number.isFinite(d)) setDuration(d);
  };

  return (
    <figure className="animate-pop flex flex-col gap-2 rounded-3xl border-2 border-control/50 bg-card p-3 lg:h-full lg:min-h-0">
      <figcaption className="flex items-center gap-2 text-lg font-extrabold">
        <Clapperboard size={20} className="text-control" aria-hidden="true" /> Así se ve de verdad
        {duration && <span className="ml-auto rounded-lg bg-space px-2 py-0.5 text-sm font-bold text-ink-soft">{mmss(duration)} min</span>}
      </figcaption>
      <video
        src={clip.start ? `${clip.src}#t=${clip.start}` : clip.src}
        controls
        muted
        playsInline
        preload="metadata"
        onError={hide}
        onLoadedMetadata={onMeta}
        className="aspect-video w-full rounded-2xl bg-black object-contain lg:aspect-auto lg:min-h-0 lg:flex-1"
        aria-label={clip.caption}
      >
        <track kind="captions" src={clip.captions} srcLang="es" label="Español" default />
      </video>
      <p className="flex items-baseline justify-between gap-2 text-sm text-ink-soft">
        <span>{clip.caption}</span>
        <span className="shrink-0 font-bold">{clip.credit}</span>
      </p>
      <div className="flex items-center gap-2 rounded-2xl bg-space px-3 py-2">
        <AstroAvatar mood="idle" size={40} />
        <p className="flex-1 font-semibold leading-snug">{clip.line}</p>
        <SpeakButton text={clip.line} size="sm" label="Escuchar a Astro" />
      </div>
    </figure>
  );
}
