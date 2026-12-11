// Astro: astronauta hecho solo con formas SVG simples.
// Estados: idle · hint · celebrate · alert (+ talking mientras habla).

const VISOR = {
  idle: '#38BDF8',
  hint: '#38BDF8',
  celebrate: '#34D399',
  alert: '#38BDF8',
};

export default function AstroAvatar({ mood = 'idle', talking = false, size = 120, className = '', title = 'Astro' }) {
  const visor = VISOR[mood] ?? VISOR.idle;
  const antenna = mood === 'hint' ? '#FBBF24' : mood === 'alert' ? '#FB7185' : '#FBBF24';
  const outline = mood === 'alert' ? '#FB7185' : 'transparent';

  return (
    <svg
      viewBox="0 0 120 140"
      width={size}
      height={(size * 140) / 120}
      className={`astro astro--${mood} ${talking ? 'is-talking' : ''} ${className}`}
      role="img"
      aria-label={title}
    >
      <g className="astro-body">
        {/* Sombra */}
        <ellipse cx="60" cy="136" rx="26" ry="3.5" fill="rgb(15 23 42 / 0.6)" />

        {/* Mochila */}
        <rect x="30" y="88" width="60" height="34" rx="12" fill="#94A3B8" />

        {/* Brazos */}
        <g className="astro-arm-l">
          <rect x="18" y="94" width="20" height="11" rx="5.5" fill="#E2E8F0" />
          <circle cx="18" cy="99.5" r="6" fill="#F1F5F9" />
        </g>
        <g className="astro-arm-r">
          <rect x="82" y="94" width="20" height="11" rx="5.5" fill="#E2E8F0" />
          <circle cx="102" cy="99.5" r="6" fill="#F1F5F9" />
        </g>

        {/* Cuerpo */}
        <rect x="36" y="84" width="48" height="42" rx="16" fill="#E2E8F0" stroke={outline} strokeWidth="3" className="astro-outline" />
        <rect x="48" y="96" width="24" height="14" rx="4" fill="#334155" />
        <circle cx="54" cy="103" r="2.5" fill="#34D399" />
        <circle cx="60" cy="103" r="2.5" fill="#FBBF24" />
        <circle cx="66" cy="103" r="2.5" fill="#FB7185" />

        {/* Piernas */}
        <rect x="42" y="120" width="14" height="14" rx="6" fill="#CBD5E1" />
        <rect x="64" y="120" width="14" height="14" rx="6" fill="#CBD5E1" />

        {/* Cabeza */}
        <g className="astro-head">
          {/* Antena */}
          <line x1="60" y1="14" x2="60" y2="4" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="4" r="5" fill={antenna} className="astro-antenna-ball" />

          {/* Casco */}
          <circle cx="60" cy="52" r="38" fill="#F1F5F9" stroke={outline} strokeWidth="3" className="astro-outline" />
          <circle cx="60" cy="52" r="38" fill="none" stroke="#CBD5E1" strokeWidth="2" opacity="0.6" />

          {/* Visor */}
          <ellipse cx="60" cy="55" rx="28" ry="21" fill="#0F172A" />
          <ellipse cx="60" cy="55" rx="25" ry="18" fill={visor} opacity="0.22" className="astro-visor" />

          {/* Ojos */}
          <ellipse cx="49" cy="51" rx="4" ry="5" fill={visor} className="astro-visor" />
          <ellipse cx="71" cy="51" rx="4" ry="5" fill={visor} className="astro-visor" />
          <circle cx="50.5" cy="49" r="1.4" fill="#F1F5F9" />
          <circle cx="72.5" cy="49" r="1.4" fill="#F1F5F9" />

          {/* Boca */}
          <ellipse cx="60" cy="64" rx="6" ry="3.5" fill={visor} className="astro-mouth astro-visor" />

          {/* Brillo del visor */}
          <path d="M40 46 Q44 38 54 36" stroke="#F1F5F9" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.5" />
        </g>
      </g>
    </svg>
  );
}
