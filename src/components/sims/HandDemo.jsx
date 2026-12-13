import { useEffect, useState } from 'react';
import { useSession } from '../../context/SessionContext';
import { prefersReducedMotion } from './SolarSystem';

// Demostración "¿Cómo se juega?": una manito 👆 toca los objetivos en orden, 2 veces.
// La primera vez en cada simulador se muestra sola; luego se repite con el botón ❓.
export function useHandDemo(simId) {
  const { progress, dispatch } = useSession();
  const seen = progress.guide.seenDemos.includes(simId);
  const [playing, setPlaying] = useState(!seen);
  return {
    playing,
    replay: () => setPlaying(true),
    done: () => {
      setPlaying(false);
      dispatch({ type: 'MARK_DEMO_SEEN', simId });
    },
  };
}

const MOVE_MS = 750;
const TAP_MS = 380;

// drag: la mano toca el primer objetivo y, sin soltar, lo lleva hasta el último.
// containerRef: contenedor con position: relative. targets: selectores CSS dentro de él.
export default function HandDemo({ containerRef, targets, playing, onDone, rounds = 2, drag = false }) {
  const [points, setPoints] = useState(null);
  const [step, setStep] = useState(-1);
  const [tapping, setTapping] = useState(false);

  // Calcula dónde está cada objetivo justo al empezar.
  useEffect(() => {
    if (!playing) return undefined;
    const id = setTimeout(() => {
      const container = containerRef.current;
      const box = container?.getBoundingClientRect();
      const found = targets.map((sel) => container?.querySelector(sel)?.getBoundingClientRect());
      if (!box || found.some((r) => !r || (r.width === 0 && r.height === 0))) {
        onDone();
        return;
      }
      // Sumar scrollLeft/scrollTop mantiene alineada la mano si el contenedor se deslizó.
      const sx = container.scrollLeft;
      const sy = container.scrollTop;
      const pts = found.map((r) => ({ x: r.left - box.left + sx + r.width / 2, y: r.top - box.top + sy + r.height / 2 }));
      setPoints({ start: { x: sx + box.width * 0.85, y: sy + box.height * 0.9 }, pts });
      setStep(-1);
    }, 500);
    return () => clearTimeout(id);
  }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps

  // Avanza: moverse → tocar → siguiente objetivo.
  useEffect(() => {
    if (!playing || !points) return undefined;
    const total = points.pts.length * rounds;
    if (step >= total) {
      const id = setTimeout(() => {
        setPoints(null);
        onDone();
      }, 300);
      return () => clearTimeout(id);
    }
    const quick = prefersReducedMotion();
    const t1 = setTimeout(() => setTapping(true), step < 0 ? 0 : quick ? 200 : MOVE_MS);
    const t2 = setTimeout(
      () => {
        setTapping(false);
        setStep((s) => s + 1);
      },
      step < 0 ? 60 : (quick ? 200 : MOVE_MS) + TAP_MS,
    );
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [playing, points, step]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!playing || !points) return null;
  const at = step < 0 ? points.start : points.pts[step % points.pts.length];
  const pressed = step >= 0 && (tapping || (drag && step % points.pts.length > 0));

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
      {pressed && (!drag || tapping) && (
        <span
          className="absolute h-14 w-14 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-astro/50"
          style={{ left: at.x, top: at.y }}
        />
      )}
      <span
        className="absolute text-5xl drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)]"
        style={{
          left: at.x,
          top: at.y,
          transform: `translate(-38%, -6%) scale(${pressed ? 0.82 : 1})`,
          transition: `left ${MOVE_MS}ms ease-in-out, top ${MOVE_MS}ms ease-in-out, transform 150ms`,
        }}
      >
        👆
      </span>
    </div>
  );
}
