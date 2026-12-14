import { useId } from 'react';
import { norm } from './lunar';

// La Luna como se ve desde la Tierra (hemisferio norte, como en Panamá) para un ángulo m de su órbita.
// m = 0 luna nueva · 90 cuarto creciente (mitad derecha) · 180 luna llena · 270 cuarto menguante.
export function litPath(m, r) {
  const a = norm(m);
  const k = Math.cos((a * Math.PI) / 180); // 1 nueva … -1 llena
  const rx = Math.abs(k) * r;
  const waxing = a <= 180;
  // Mitad iluminada (derecha si crece, izquierda si mengua) + borde de sombra en forma de elipse
  const outer = waxing ? 1 : 0;
  const inner = (k > 0) === waxing ? 0 : 1; // creciente fino: el borde se curva hacia el lado iluminado
  return `M 0 ${-r} A ${r} ${r} 0 0 ${outer} 0 ${r} A ${rx} ${r} 0 0 ${inner} 0 ${-r} Z`;
}

export default function MoonPhase({ angle, size = 80, red = false, label, className = '' }) {
  const id = `ph${useId().replace(/:/g, '')}`;
  const r = 40;
  const a = norm(angle);
  return (
    <svg width={size} height={size} viewBox="-46 -46 92 92" className={className} role="img" aria-label={label ?? 'La Luna vista desde la Tierra'}>
      <defs>
        <radialGradient id={`${id}-lit`} cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor={red ? '#FCA5A5' : '#F8FAFC'} />
          <stop offset="100%" stopColor={red ? '#B91C1C' : '#CBD5E1'} />
        </radialGradient>
      </defs>
      <circle r={r + 3} fill="#0B1020" />
      <circle r={r} fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
      {red ? (
        <circle r={r} fill={`url(#${id}-lit)`} opacity="0.9" />
      ) : (
        a > 3 && a < 357 && <path d={litPath(a, r)} fill={`url(#${id}-lit)`} />
      )}
      {/* cráteres suaves */}
      <g fill="#000" opacity="0.12">
        <circle cx="-12" cy="-10" r="7" />
        <circle cx="14" cy="8" r="5" />
        <circle cx="-4" cy="18" r="4" />
      </g>
    </svg>
  );
}
