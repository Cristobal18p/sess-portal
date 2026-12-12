// Mini animaciones de los descubrimientos de la Misión 4 (lienzo de 240 × 150).

// Báscula con su aguja: muestra los kilos y la aguja oscila hasta el valor
function Scale({ x, y, kg, color, label }) {
  const angle = Math.min(80, (kg / 90) * 160 - 80); // 0 kg → -80°, 90 kg → 80°
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-38" y="-6" width="76" height="40" rx="9" fill="#1E293B" stroke={color} strokeWidth="2" />
      <path d="M -24 12 A 24 24 0 0 1 24 12" fill="none" stroke="#334155" strokeWidth="5" />
      <line x1="0" y1="12" x2="0" y2="-8" stroke={color} strokeWidth="3" strokeLinecap="round">
        <animateTransform
          attributeName="transform"
          type="rotate"
          values={`-80 0 12;${angle + 12} 0 12;${angle - 6} 0 12;${angle} 0 12`}
          dur="1.6s"
          fill="freeze"
        />
      </line>
      <text y="29" textAnchor="middle" fontSize="11" fontWeight="900" fill="#F1F5F9">
        {kg} kg
      </text>
      <text y="52" textAnchor="middle" fontSize="12" fontWeight="900" fill={color}>
        {label}
      </text>
    </g>
  );
}

function Compare({ label, other, kg, color }) {
  return (
    <svg viewBox="0 0 240 150" className="h-full w-full" role="img" aria-label={label}>
      <Scale x={62} y={58} kg={35} color="#60A5FA" label="Tierra" />
      <text x="120" y="70" textAnchor="middle" fontSize="18" fontWeight="900" fill="#94A3B8">
        →
      </text>
      <Scale x={178} y={58} kg={kg} color={color} label={other} />
    </svg>
  );
}

const Mars = () => <Compare label="Astro pesa 35 kg en la Tierra y 13 en Marte" other="Marte" kg={13.3} color="#FB923C" />;
const Jupiter = () => <Compare label="Astro pesa 35 kg en la Tierra y 89 en Júpiter" other="Júpiter" kg={88.6} color="#F59E0B" />;

function Jump() {
  const col = (x, h, label, color, dur) => (
    <g>
      <rect x={x - 30} y="128" width="60" height="8" rx="4" fill={color} />
      <circle cx={x} cy="116" r="11" fill="#F1F5F9">
        <animate attributeName="cy" values={`116;${116 - h};116`} dur={dur} keySplines=".2 .7 .4 1;.6 0 .8 .3" calcMode="spline" repeatCount="indefinite" />
      </circle>
      <line x1={x + 38} y1="116" x2={x + 38} y2={116 - h} stroke={color} strokeWidth="2" strokeDasharray="3 3" />
      <text x={x} y="148" textAnchor="middle" fontSize="11" fontWeight="900" fill="#F1F5F9">
        {label}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 240 150" className="h-full w-full" role="img" aria-label="En la Tierra Astro salta 30 cm; en Marte, 79 cm">
      {col(62, 32, 'Tierra: 30 cm', '#2563EB', '1s')}
      {col(172, 92, 'Marte: 79 cm', '#C2410C', '1.6s')}
    </svg>
  );
}

function Saturn() {
  return (
    <svg viewBox="0 0 240 150" className="h-full w-full" role="img" aria-label="Saturno es enorme, pero Astro pesa casi lo mismo que en la Tierra">
      <circle cx="40" cy="48" r="7" fill="#2563EB" />
      <text x="40" y="72" textAnchor="middle" fontSize="10" fontWeight="800" fill="#F1F5F9">
        Tierra
      </text>
      <ellipse cx="150" cy="48" rx="88" ry="14" fill="none" stroke="#FDE68A" strokeWidth="5" opacity="0.7" />
      <circle cx="150" cy="48" r="42" fill="#CA8A04" />
      <ellipse cx="150" cy="40" rx="40" ry="6" fill="#FEF3C7" opacity="0.4" />
      <path d="M 62 48 A 88 14 0 0 0 238 48" fill="none" stroke="#FDE68A" strokeWidth="5" />
      <g transform="translate(0 6)">
        <text x="40" y="118" textAnchor="middle" fontSize="20" fontWeight="900" fill="#60A5FA">
          35 kg
        </text>
        <text x="96" y="118" textAnchor="middle" fontSize="20" fontWeight="900" fill="#94A3B8">
          ≈
        </text>
        <text x="150" y="118" textAnchor="middle" fontSize="20" fontWeight="900" fill="#FBBF24">
          37 kg
          <animate attributeName="opacity" values="0.5;1;0.5" dur="1.8s" repeatCount="indefinite" />
        </text>
        <text x="120" y="140" textAnchor="middle" fontSize="11" fontWeight="800" fill="#CBD5E1">
          enorme, pero pesas casi igual
        </text>
      </g>
    </svg>
  );
}

export const GRAVITY_FACTS = {
  'grav-mars': Mars,
  'grav-jupiter': Jupiter,
  'grav-jump': Jump,
  'grav-saturn': Saturn,
};
