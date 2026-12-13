import { useSession } from '../../context/SessionContext';

// En celular (menos de 1024 px) no se muestra: la barra no cabe y ahí se puede ampliar con los dedos.
export default function FontSizeControl() {
  const { progress, dispatch } = useSession();
  const scale = progress.guide.fontScale;
  const set = (s) => dispatch({ type: 'SET_FONT_SCALE', scale: Math.round(s * 10) / 10 });

  return (
    <div className="hidden items-center rounded-xl bg-card lg:flex" role="group" aria-label="Tamaño de letra">
      <button
        type="button"
        onClick={() => set(scale - 0.1)}
        disabled={scale <= 0.9}
        className="h-10 rounded-l-xl px-2.5 font-extrabold text-ink-soft transition hover:bg-edge disabled:opacity-40"
        aria-label="Letra más pequeña"
      >
        A−
      </button>
      <button
        type="button"
        onClick={() => set(scale + 0.1)}
        disabled={scale >= 1.3}
        className="h-10 rounded-r-xl px-2.5 text-lg font-extrabold text-ink transition hover:bg-edge disabled:opacity-40"
        aria-label="Letra más grande"
      >
        A+
      </button>
    </div>
  );
}
