import { createBrowserRouter, RouterProvider } from 'react-router';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Onboarding from './pages/Onboarding';
import ExplorationMap from './pages/ExplorationMap';
import Mission from './pages/Mission';
import Activity from './pages/Activity';
import Exam from './pages/Exam';
import About from './pages/About';
import Materials from './pages/Materials';
import NotFound from './pages/NotFound';

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/bienvenida', element: <Onboarding /> },
      { path: '/mapa', element: <ExplorationMap /> },
      { path: '/mision/:missionId', element: <Mission /> },
      { path: '/actividad', element: <Activity /> },
      { path: '/examen', element: <Exam /> },
      { path: '/materiales', element: <Materials /> },
      { path: '/acerca', element: <About /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
