import { useRef, useState } from 'react';
import { NETWORK_NODES } from '../../data/aboutData';

// Diagrama de conectividad (§8.1 y Módulo 3 del examen): Usuario → Dispositivo → Red → Internet → Recurso educativo.
// Versión sencilla: 5 paradas, una línea, un puntito que va y vuelve, y 🔒 en el tramo que llega a la app.
// Al tocar una parada (o con las flechas del teclado) se lee qué hace. Colores fijos para exportarlo como PNG;
// con `titled` lleva también el título (para el informe).
const C = { space: '#0f172a', card: '#1e293b', edge: '#475569', ink: '#f1f5f9', soft: '#cbd5e1', control: '#38bdf8', selected: '#0c4a6e' };
const W = 1000;
const R = 44;
const X = NETWORK_NODES.map((_, i) => 100 + i * 200);
const LAST = NETWORK_NODES.length - 1;

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function NetworkDiagram({ titled = false }) {
  const top = titled ? 60 : 0;
  const Y = 64 + top;
  const H = Y + 120;
  const [selected, setSelected] = useState(0);
  const [still] = useState(reducedMotion);
  const svgRef = useRef(null);
  const node = NETWORK_NODES[selected];
  const route = `M${X[0] + R} ${Y} H${X[LAST] - R}`;

  const onKey = (e, i) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setSelected(i);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + NETWORK_NODES.length) % NETWORK_NODES.length;
      setSelected(next);
      svgRef.current?.querySelectorAll('[data-node]')[next]?.focus();
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <svg
        ref={svgRef}
        id="diagrama-conectividad"
        viewBox={`0 0 ${W} ${H}`}
        className="hidden w-full rounded-3xl sm:block"
        style={{ background: C.space }}
        role="group"
        aria-label="Diagrama de conectividad: usuario, dispositivo, red, Internet y recurso educativo"
        xmlns="http://www.w3.org/2000/svg"
        fontFamily="Nunito Variable, Nunito, system-ui, sans-serif"
      >
        {titled && (
          <text x={W / 2} y="40" textAnchor="middle" fill={C.ink} fontSize="24" fontWeight="900">
            Diagrama de conectividad
          </text>
        )}

        <path d={route} stroke={C.edge} strokeWidth="4" fill="none" />
        {/* Conexión segura hasta la app */}
        <text x={(X[LAST - 1] + X[LAST]) / 2} y={Y - 12} textAnchor="middle" fontSize="22">
          🔒
        </text>
        {!still && (
          <circle r="7" fill={C.control}>
            <animateMotion dur="6s" repeatCount="indefinite" path={route} keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear" />
          </circle>
        )}

        {NETWORK_NODES.map((n, i) => {
          const on = i === selected;
          return (
            <g
              key={n.id}
              data-node
              role="button"
              tabIndex={on ? 0 : -1}
              aria-pressed={on}
              aria-label={`${n.concept}, ${n.label}: ${n.text}`}
              onClick={() => setSelected(i)}
              onKeyDown={(e) => onKey(e, i)}
              style={{ cursor: 'pointer', outline: 'none' }}
              className="group"
            >
              <circle
                cx={X[i]}
                cy={Y}
                r={R}
                fill={on ? C.selected : C.card}
                stroke={on ? C.control : C.edge}
                strokeWidth={on ? 5 : 3}
                className="transition-[stroke] group-hover:stroke-[#38bdf8] group-focus-visible:stroke-[#fbbf24]"
              />
              <text x={X[i]} y={Y + 13} textAnchor="middle" fontSize="38">
                {n.icon}
              </text>
              <text x={X[i]} y={Y + R + 30} textAnchor="middle" fill={on ? C.control : C.ink} fontSize="19" fontWeight="900">
                {n.concept}
              </text>
              <text x={X[i]} y={Y + R + 52} textAnchor="middle" fill={C.soft} fontSize="16" fontWeight="600">
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Celular: las mismas paradas, una debajo de otra */}
      <ol className="flex flex-col sm:hidden" aria-label="Diagrama de conectividad">
        {NETWORK_NODES.map((n, i) => (
          <li key={n.id} className="flex flex-col">
            {i > 0 && (
              <span className="ml-8 leading-none text-control" aria-hidden="true">
                ↕{i === LAST && ' 🔒'}
              </span>
            )}
            <button
              type="button"
              onClick={() => setSelected(i)}
              aria-pressed={i === selected}
              className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-2 text-left ${
                i === selected ? 'border-control bg-control/15' : 'border-edge bg-card'
              }`}
            >
              <span className="text-3xl" aria-hidden="true">
                {n.icon}
              </span>
              <span className="leading-tight">
                <span className="block font-black">{n.concept}</span>
                <span className="text-sm text-ink-soft">{n.label}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <p aria-live="polite" className="flex items-center gap-3 rounded-2xl bg-card px-4 py-3 text-lg">
        <span className="text-3xl" aria-hidden="true">
          {node.icon}
        </span>
        <span>
          <strong className="font-extrabold">{node.concept}:</strong> {node.text}
        </span>
      </p>
    </div>
  );
}
