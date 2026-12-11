import { Link } from 'react-router';
import AstroAvatar from '../components/astro/AstroAvatar';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-center">
      <AstroAvatar mood="hint" size={140} />
      <h1 className="text-3xl font-black">¡Uy! Nos perdimos en el espacio</h1>
      <Link to="/mapa" className="rounded-2xl bg-control px-6 py-3 text-lg font-extrabold text-space hover:brightness-110">
        Volver al mapa
      </Link>
    </div>
  );
}
