import { lazy } from 'react';

// Registro de las partes propias de cada misión: el simulador del paso Explora y los 3 niveles de Retos.
// Despegue, la estructura de Retos y Cierre son comunes (components/mission).
// Cada misión es un archivo aparte que se descarga solo cuando se abre (la app inicial carga más rápido).
const LOADERS = {
  orbital: () => import('./orbital/views'),
  sorter: () => import('./sorter/views'),
  eclipse: () => import('./eclipse/views'),
  gravity: () => import('./gravity/views'),
};

const lazyViews = (load) => ({
  Explore: lazy(() => load().then((m) => ({ default: m.Explore }))),
  levels: [0, 1, 2].map((i) => lazy(() => load().then((m) => ({ default: m.levels[i] })))),
});

export const MISSION_VIEWS = Object.fromEntries(Object.entries(LOADERS).map(([id, load]) => [id, lazyViews(load)]));
