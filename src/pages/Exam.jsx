import ProtectedRoute from '../components/routing/ProtectedRoute';
import ComingSoon from '../components/ui/ComingSoon';

export default function Exam() {
  return (
    <ProtectedRoute stopId="exam">
      <ComingSoon emoji="📝" title="Examen final" />
    </ProtectedRoute>
  );
}
