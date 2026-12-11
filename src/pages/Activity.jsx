import ProtectedRoute from '../components/routing/ProtectedRoute';
import ComingSoon from '../components/ui/ComingSoon';

export default function Activity() {
  return (
    <ProtectedRoute stopId="activity">
      <ComingSoon emoji="🧠" title="¿Mito o realidad?" />
    </ProtectedRoute>
  );
}
