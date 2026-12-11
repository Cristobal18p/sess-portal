import { Link } from 'react-router';

export default function Footer() {
  return (
    <footer className="relative z-10 mt-auto border-t border-edge/60">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-sm text-ink-soft">
        <span>Explorando el Sistema Solar · 2026</span>
        <Link to="/acerca" className="rounded-lg px-2 py-1 font-semibold text-control hover:underline">
          Acerca de esta app
        </Link>
      </div>
    </footer>
  );
}
