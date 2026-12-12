import { useState } from 'react';
import { BODY_BY_ID, PHOTOS } from '../../data/planetsData';
import { BodyIcon } from '../sims/BodyGlyph';

// Foto real de un cuerpo (NASA). Si la foto no está, muestra el dibujo del simulador.
export default function PlanetPhoto({ body, size = 96, showCredit = false }) {
  const [failed, setFailed] = useState(false);
  const photo = PHOTOS[body];
  const info = BODY_BY_ID[body];

  if (!photo || failed) {
    return (
      <span className="inline-flex items-center justify-center rounded-full bg-space" style={{ width: size, height: size }}>
        {info && <BodyIcon body={info} size={size * 0.8} />}
      </span>
    );
  }

  return (
    <figure className="m-0 inline-flex flex-col items-center gap-1">
      <img
        src={photo.src}
        alt={`Foto real de ${info?.name ?? body}`}
        onError={() => setFailed(true)}
        width={size}
        height={size}
        loading="lazy"
        className="rounded-full bg-black object-cover shadow-lg ring-2 ring-edge"
        style={{ width: size, height: size }}
      />
      {showCredit && <figcaption className="text-[10px] font-semibold text-ink-soft/80">Foto: {photo.credit}</figcaption>}
    </figure>
  );
}
