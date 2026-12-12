import { useEffect, useRef, useState } from 'react';

// Después de felicitar (o de explicar qué repasar), Astro lleva al niño solo al siguiente lugar.
// Siempre se puede ir ya o quedarse: nada se mueve sin que el niño pueda detenerlo.
// `paused`: detiene la cuenta, por ejemplo al abrir un material encima (queda el botón "Ir al …").
// `compact`: sin marco propio y con letra un poco menor, para ir dentro de otro recuadro (Cierre de misión).
export default function AutoNext({ to, onGo, seconds = 8, tone = 'success', paused = false, compact = false, onStop }) {
  // "a" + "el …" se contrae en "al …" (Te llevo al mapa / Ir al examen)
  const [prep, place] = to.startsWith('el ') ? ['al', to.slice(3)] : ['a', to];
  const [left, setLeft] = useState(seconds);
  const [stoppedByUser, setStopped] = useState(false);
  const stopped = stoppedByUser || paused;
  const stopRef = useRef(onStop);
  useEffect(() => {
    stopRef.current = onStop;
  });
  useEffect(() => {
    if (stopped) stopRef.current?.();
  }, [stopped]);
  // Una vez pausada no se reanuda sola: al cerrar el material queda el botón "Ir al …"
  useEffect(() => {
    if (paused) setStopped(true);
  }, [paused]);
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
    <div className={compact ? 'flex flex-col gap-1.5' : 'flex flex-col gap-2 rounded-2xl border-2 border-edge bg-space p-3'} role="status">
      <div className={`flex flex-wrap items-center justify-center gap-y-2 ${compact ? 'gap-x-3' : 'gap-x-4'}`}>
        <p className={`text-center font-bold ${compact ? 'text-base' : 'text-lg'}`}>
          Te llevo {prep} <span className="text-control">{place}</span> en <span className="font-black">{left}</span>…
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => goRef.current()}
            className="rounded-2xl bg-control px-4 py-2 text-lg font-black text-space hover:brightness-110"
          >
            Ir ahora
          </button>
          <button
            type="button"
            onClick={() => setStopped(true)}
            className="rounded-2xl border-2 border-edge px-4 py-2 text-lg font-bold text-ink-soft hover:bg-edge"
          >
            Quedarme aquí
          </button>
        </div>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-card" aria-hidden="true">
        <div className={`h-full rounded-full ${bar} transition-all duration-1000 ease-linear`} style={{ width: `${(left / seconds) * 100}%` }} />
      </div>
    </div>
  );
}
