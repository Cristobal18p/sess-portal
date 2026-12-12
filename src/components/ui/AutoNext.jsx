import { useEffect, useRef, useState } from 'react';

// Después de felicitar (o de explicar qué repasar), Astro lleva al niño solo al siguiente lugar.
// Siempre se puede ir ya o quedarse: nada se mueve sin que el niño pueda detenerlo.
export default function AutoNext({ to, onGo, seconds = 8, tone = 'success' }) {
  // "a" + "el …" se contrae en "al …" (Te llevo al mapa / Ir al examen)
  const [prep, place] = to.startsWith('el ') ? ['al', to.slice(3)] : ['a', to];
  const [left, setLeft] = useState(seconds);
  const [stopped, setStopped] = useState(false);
  const goRef = useRef(onGo);
  useEffect(() => {
    goRef.current = onGo;
  });

  useEffect(() => {
    if (stopped) return undefined;
    if (left <= 0) {
      goRef.current();
      return undefined;
    }
    const timer = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left, stopped]);

  if (stopped) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => goRef.current()}
          className="rounded-2xl bg-control px-6 py-3 text-lg font-black text-space hover:brightness-110"
        >
          Ir {prep} {place} →
        </button>
      </div>
    );
  }

  const bar = tone === 'success' ? 'bg-success' : 'bg-astro';
  return (
    <div className="flex flex-col gap-2 rounded-2xl border-2 border-edge bg-space p-3" role="status">
      <p className="text-center text-lg font-bold">
        Te llevo {prep} <span className="text-control">{place}</span> en <span className="font-black">{left}</span>…
      </p>
      <div className="h-2 overflow-hidden rounded-full bg-card" aria-hidden="true">
        <div className={`h-full rounded-full ${bar} transition-all duration-1000 ease-linear`} style={{ width: `${(left / seconds) * 100}%` }} />
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => goRef.current()}
          className="rounded-2xl bg-control px-5 py-2.5 text-lg font-black text-space hover:brightness-110"
        >
          Ir ahora
        </button>
        <button
          type="button"
          onClick={() => setStopped(true)}
          className="rounded-2xl border-2 border-edge px-5 py-2.5 text-lg font-bold text-ink-soft hover:bg-edge"
        >
          Quedarme aquí
        </button>
      </div>
    </div>
  );
}
