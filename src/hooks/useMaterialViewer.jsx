import { useCallback, useState } from 'react';
import { useSession } from '../context/SessionContext';
import { ASTRO } from '../data/astroLines';
import { MATERIAL_BY_ID, TOTAL_MATERIALS, countOpened } from '../data/materialsData';
import MaterialViewer from '../components/materials/MaterialViewer';

// Abre un material en su ventana y lo anota como abierto (solo el id, nada personal).
// Al abrir el último que faltaba, Astro entrega la insignia "Explorador curioso".
export function useMaterialViewer() {
  const { progress, dispatch, setAstro } = useSession();
  const [current, setCurrent] = useState(null);
  const opened = progress.extrasOpened;

  const openMaterial = useCallback(
    (id) => {
      const material = MATERIAL_BY_ID[id];
      if (!material) return;
      setCurrent(material);
      if (opened.includes(id)) return;
      dispatch({ type: 'OPEN_EXTRA', extraId: id });
      if (countOpened(opened) + 1 === TOTAL_MATERIALS) setAstro('celebrate', ASTRO.badgeCurious);
    },
    [opened, dispatch, setAstro],
  );

  const close = useCallback(() => setCurrent(null), []);
  const viewer = current ? <MaterialViewer material={current} onClose={close} /> : null;

  return { openMaterial, viewer, isOpen: current !== null, opened };
}
