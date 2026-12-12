import { useEffect, useState } from 'react';

// Cuenta el tiempo sin interacción (clic, toque o tecla) y devuelve la etapa:
// 0 = activo · 1 = pasaron `steps[0]` ms · 2 = pasaron `steps[1]` ms …
// `resetKey`: al cambiar, la cuenta vuelve a cero (por ejemplo, tras un descubrimiento).
export function useIdle({ enabled = true, steps = [20000, 40000], resetKey } = {}) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    setStage(0);
    if (!enabled) return undefined;
    let timers = [];
    const arm = () => {
      timers.forEach(clearTimeout);
      timers = steps.map((ms, i) => setTimeout(() => setStage(i + 1), ms));
    };
    const onActivity = () => {
      setStage(0);
      arm();
    };
    arm();
    window.addEventListener('pointerdown', onActivity);
    window.addEventListener('keydown', onActivity);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('pointerdown', onActivity);
      window.removeEventListener('keydown', onActivity);
    };
  }, [enabled, resetKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return stage;
}
