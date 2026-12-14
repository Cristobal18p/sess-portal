import AstroAvatar from '../components/astro/AstroAvatar';

// Pantalla de error general: si una parte de la app no carga (sin Internet o versión nueva recién publicada),
// Astro lo explica y ofrece volver a cargar. El avance está guardado en el navegador, así que no se pierde.
export default function AppError() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center" role="alert">
      <AstroAvatar mood="hint" size={130} />
      <h1 className="text-3xl font-black">¡Uy! Algo no cargó bien</h1>
      <p className="max-w-md text-lg text-ink-soft">
        Revisa tu conexión a Internet y vuelve a intentarlo.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-2xl bg-control px-6 py-3 text-lg font-extrabold text-space hover:brightness-110"
        >
          Intentar otra vez
        </button>
        {/* Enlace normal (no <Link>): recarga la app completa */}
        <a href="/mapa" className="rounded-2xl border-2 border-edge px-6 py-3 text-lg font-bold text-ink-soft hover:bg-edge">
          Volver al mapa
        </a>
      </div>
    </main>
  );
}
