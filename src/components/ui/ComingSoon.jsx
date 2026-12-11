import { Link } from 'react-router';
import AstroAvatar from '../astro/AstroAvatar';

// Pantalla temporal para paradas que se construyen en módulos siguientes.
export default function ComingSoon({ emoji, title }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl border-2 border-dashed border-edge p-10 text-center">
      <AstroAvatar mood="hint" size={120} />
      <h1 className="text-3xl font-black">
        <span aria-hidden="true">{emoji}</span> {title}
      </h1>
      <p className="text-lg text-ink-soft">Astro está preparando esta parada.</p>
      <Link to="/mapa" className="rounded-2xl bg-control px-6 py-3 text-lg font-extrabold text-space hover:brightness-110">
        Volver al mapa
      </Link>
    </div>
  );
}
