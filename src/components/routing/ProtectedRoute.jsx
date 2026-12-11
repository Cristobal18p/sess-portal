import { Navigate } from 'react-router';
import { useSession } from '../../context/SessionContext';

// Bloquea una parada de la ruta hasta completar la anterior.
// El mapa recibe qué parada se intentó abrir y Astro explica por qué está cerrada.
export default function ProtectedRoute({ stopId, children }) {
  const { isStopUnlocked } = useSession();
  if (!isStopUnlocked(stopId)) return <Navigate to="/mapa" replace state={{ blockedStop: stopId }} />;
  return children;
}
