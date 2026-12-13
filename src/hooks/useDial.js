import { useEffect, useRef } from 'react';
import { norm } from '../components/sims/lunar';

// Mover algo en círculo con el mouse, el dedo o el teclado (la Tierra que gira, la Luna en su órbita).
// - Arrastrar: sigue al puntero. Tocar un punto: va hasta allí con un movimiento suave. Flechas: 15° por tecla.
// - onMove(ángulo, cambio) en cada movimiento; onEnd(ángulo) cuando el niño suelta o deja de moverlo.
// - relative: gira desde donde se agarró (Tierra). Sin relative: va a donde está el puntero (Luna).
// - snap(ángulo): acomoda el ángulo (por ejemplo, justo en línea con el Sol).
const TAP_PX = 6;
const GLIDE_MS = 550;
const STEP = 15;

const short = (d) => norm(d + 180) - 180; // camino más corto, de -180 a 180
const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function useDial({ value, angleAt, onMove, onEnd, relative = false, snap = (a) => a }) {
  const opts = useRef(null);
  opts.current = { angleAt, onMove, onEnd, snap };
  const live = useRef(value);
  const busy = useRef(false);
  const drag = useRef(null);
  const raf = useRef(0);
  const keyTimer = useRef(0);
  if (!busy.current) live.current = value;

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      clearTimeout(keyTimer.current);
    },
    [],
  );

  if (!onMove) return {};

  const go = (next) => {
    const delta = short(next - live.current);
    live.current = norm(next);
    opts.current.onMove?.(live.current, delta);
  };
  const finish = () => {
    busy.current = false;
    opts.current.onEnd?.(live.current);
  };
  const glide = (target) => {
    const from = live.current;
    const turn = short(target - from);
    if (calm()) {
      go(target);
      finish();
      return;
    }
    const t0 = performance.now();
    const tick = () => {
      const k = Math.min(1, Math.max(0, (performance.now() - t0) / GLIDE_MS));
      go(from + turn * (1 - (1 - k) ** 3));
      if (k < 1) raf.current = requestAnimationFrame(tick);
      else finish();
    };
    raf.current = requestAnimationFrame(tick);
  };

  return {
    onPointerDown: (e) => {
      if (e.button > 0 || drag.current) return;
      cancelAnimationFrame(raf.current);
      clearTimeout(keyTimer.current);
      e.currentTarget.setPointerCapture?.(e.pointerId);
      busy.current = true;
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, last: opts.current.angleAt(e), moved: false };
    },
    onPointerMove: (e) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < TAP_PX) return;
      d.moved = true;
      const a = opts.current.angleAt(e);
      go(relative ? live.current + short(a - d.last) : opts.current.snap(a));
      d.last = a;
    },
    onPointerUp: (e) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      drag.current = null;
      if (d.moved) finish();
      else glide(opts.current.snap(d.last));
    },
    onPointerCancel: () => {
      if (!drag.current) return;
      drag.current = null;
      finish();
    },
    onKeyDown: (e) => {
      const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      cancelAnimationFrame(raf.current);
      busy.current = true;
      go(Math.round((live.current + dir * STEP) / STEP) * STEP);
      clearTimeout(keyTimer.current);
      keyTimer.current = setTimeout(finish, 700);
    },
  };
}
