import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

// Confeti espacial de logro: estrellas, planetas y papelitos que saltan y caen una sola vez.
// Es solo adorno: no bloquea los toques, no lo leen los lectores de pantalla y no mueve al estudiante de lugar.
// Con "reducir movimiento" activado en el equipo no se muestra.
const COLORS = ['#FBBF24', '#38BDF8', '#34D399', '#A78BFA', '#F472B6', '#FB923C'];
const SHAPES = ['star', 'planet', 'paper'];
const PIECES = 54;
const SHOW_MS = 4200; // dura un poco más que la caída más larga

const between = (min, max) => min + Math.random() * (max - min);

const makePieces = () =>
  Array.from({ length: PIECES }, (_, i) => {
    const fromLeft = i % 2 === 0; // dos cañones: uno a cada lado
    return {
      id: i,
      shape: SHAPES[i % SHAPES.length],
      color: COLORS[i % COLORS.length],
      size: between(12, 24),
      style: {
        left: fromLeft ? '8%' : '92%',
        '--x': `${(fromLeft ? 1 : -1) * between(4, 80)}vw`,
        '--up': `${-between(45, 88)}vh`,
        '--spin': `${between(-720, 720)}deg`,
        animationDelay: `${between(0, 450)}ms`,
        animationDuration: `${between(2500, 3600)}ms`,
      },
    };
  });

function Piece({ shape, color, size }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size}>
      {shape === 'star' && <path d="M12 1.5l3.1 6.9 7.4.8-5.5 5 1.6 7.3L12 17.8l-6.6 3.7L7 14.2l-5.5-5 7.4-.8z" fill={color} />}
      {shape === 'planet' && (
        <>
          <circle cx="12" cy="12" r="7" fill={color} />
          <ellipse cx="12" cy="12" rx="11.5" ry="3.4" fill="none" stroke="#F1F5F9" strokeWidth="1.8" transform="rotate(-18 12 12)" />
        </>
      )}
      {shape === 'paper' && <rect x="7" y="3" width="9" height="18" rx="2" fill={color} />}
    </svg>
  );
}

export default function Celebration() {
  const [pieces] = useState(makePieces);
  const [show, setShow] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const timer = window.setTimeout(() => setShow(false), SHOW_MS);
    return () => window.clearTimeout(timer);
  }, []);

  if (!show) return null;
  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true" data-celebration>
      {pieces.map((p) => (
        <span key={p.id} className="confetti-piece" style={p.style}>
          <Piece shape={p.shape} color={p.color} size={p.size} />
        </span>
      ))}
    </div>,
    document.body,
  );
}
