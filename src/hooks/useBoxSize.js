import { useLayoutEffect, useState } from 'react';

// Tamaño real (en píxeles) de un recuadro en pantalla; se actualiza si cambia la ventana.
// Sirve para que los dibujos se acomoden a celular, laptop o monitor.
export function useBoxSize(ref) {
  const [size, setSize] = useState(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = el;
      if (width && height) setSize((prev) => (prev && prev.width === width && prev.height === height ? prev : { width, height }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}
