// Contenido de cada misión (historia, descubrimientos, retos y cierre).
// Se completa módulo por módulo: M1 y M2 (día 2), M3 (día 3), M4 (día 4).
// Regla: cada texto tiene un id estable; ningún dato se repite en dos lugares (PLAN_DEV.md §3.7).

export const MISSIONS = {
  orbital: { id: 'orbital', ready: false, discoveries: [] },
  sorter: { id: 'sorter', ready: false, discoveries: [] },
  eclipse: { id: 'eclipse', ready: false, discoveries: [] },
  gravity: { id: 'gravity', ready: false, discoveries: [] },
};

export const TOTAL_DISCOVERIES = Object.values(MISSIONS).reduce(
  (sum, m) => sum + m.discoveries.length,
  0,
);
