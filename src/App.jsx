import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Onboarding from './pages/Onboarding';
import ExplorationMap from './pages/ExplorationMap';
import Mission from './pages/Mission';
import Activity from './pages/Activity';
import NotFound from './pages/NotFound';
import AppError from './pages/AppError';
import Loading from './components/ui/Loading';

// Páginas que no son el primer paso del recorrido: se cargan aparte para que la app arranque más liviana
const Exam = lazy(() => import('./pages/Exam'));
const About = lazy(() => import('./pages/About'));
const Materials = lazy(() => import('./pages/Materials'));
const later = (page) => <Suspense fallback={<Loading />}>{page}</Suspense>;

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <AppError />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/bienvenida', element: <Onboarding /> },
      { path: '/mapa', element: <ExplorationMap /> },
      { path: '/mision/:missionId', element: <Mission /> },
      { path: '/actividad', element: <Activity /> },
      { path: '/examen', element: later(<Exam />) },
      { path: '/materiales', element: later(<Materials />) },
      { path: '/acerca', element: later(<About />) },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
