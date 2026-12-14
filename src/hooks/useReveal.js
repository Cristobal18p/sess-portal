import { useEffect, useRef } from 'react';

// En celular y tablet la página se desplaza: cuando aparece un resultado debajo del juego,
// lo lleva al centro de la pantalla para que el botón de seguir quede a la vista.
// En laptop todo cabe, así que no mueve nada.
export function useReveal(active) {
  const ref = useRef(null);
  useEffect(() => {
    if (!active || window.innerWidth >= 1024) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ref.current?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  }, [active]);
  return ref;
}
