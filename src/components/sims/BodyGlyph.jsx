import { BODIES } from '../../data/planetsData';

// Degradados de todos los cuerpos. Va una vez dentro de cada <svg>, con un prefijo único.
export function BodyGradients({ prefix }) {
  return (
    <defs>
      {BODIES.map((b) => (
        <radialGradient key={b.id} id={`${prefix}-${b.id}`} cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor={b.colors[0]} />
          <stop offset="100%" stopColor={b.colors[1]} />
        </radialGradient>
      ))}
    </defs>
  );
}

// Dibujo simple de un cuerpo (Sol o planeta) centrado en (x, y).
export function BodyGlyph({ body, x = 0, y = 0, r = body.size, prefix }) {
  const fill = `url(#${prefix}-${body.id})`;
  return (
    <g transform={`translate(${x} ${y})`}>
      {body.id === 'sun' && <circle r={r * 1.4} fill="#F59E0B" opacity="0.18" />}
      {body.rings && (
        <g transform="rotate(-14)">
          <path d={`M ${-r * 2} 0 A ${r * 2} ${r * 0.55} 0 0 1 ${r * 2} 0`} fill="none" stroke="#E7D7A8" strokeWidth={r * 0.28} opacity="0.85" />
        </g>
      )}
      <circle r={r} fill={fill} />
      {body.bands && (
        <>
          <ellipse cy={-r * 0.32} rx={r * 0.9} ry={r * 0.11} fill="#9A3412" opacity="0.45" />
          <ellipse cy={r * 0.22} rx={r * 0.95} ry={r * 0.13} fill="#9A3412" opacity="0.4" />
          <ellipse cx={r * 0.35} cy={r * 0.45} rx={r * 0.2} ry={r * 0.12} fill="#B91C1C" opacity="0.7" />
        </>
      )}
      {body.land && (
        <>
          <ellipse cx={-r * 0.3} cy={-r * 0.2} rx={r * 0.35} ry={r * 0.25} fill={body.land} />
          <ellipse cx={r * 0.35} cy={r * 0.3} rx={r * 0.28} ry={r * 0.2} fill={body.land} />
        </>
      )}
      {body.tilted && (
        <ellipse rx={r * 0.28} ry={r * 1.55} fill="none" stroke="#A5F3FC" strokeWidth={r * 0.12} opacity="0.8" />
      )}
      {body.rings && (
        <g transform="rotate(-14)">
          <path d={`M ${-r * 2} 0 A ${r * 2} ${r * 0.55} 0 0 0 ${r * 2} 0`} fill="none" stroke="#E7D7A8" strokeWidth={r * 0.28} opacity="0.95" />
        </g>
      )}
    </g>
  );
}

// Miniatura en HTML (para bandejas, botones y tarjetas)
export function BodyIcon({ body, size = 36, className = '' }) {
  const prefix = `icon-${body.id}`;
  const pad = body.rings ? 2.2 : body.id === 'sun' ? 1.45 : body.tilted ? 1.6 : 1.1;
  const half = body.size * pad;
  return (
    <svg width={size} height={size} viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`} className={className} aria-hidden="true">
      <BodyGradients prefix={prefix} />
      <BodyGlyph body={body} prefix={prefix} />
    </svg>
  );
}
