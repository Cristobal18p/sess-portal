import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useSession } from '../context/SessionContext';
import { ASTRO } from '../data/astroLines';
import AstroGuide from '../components/astro/AstroGuide';
import ExitConfirmModal from '../components/ui/ExitConfirmModal';

// Acerca: diagrama de conectividad, seguridad, accesibilidad y créditos (se completa en el módulo final).
export default function About() {
  const navigate = useNavigate();
  const { setAstro, resetProgress, teacherMode } = useSession();
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setAstro('idle', ASTRO.aboutIntro);
  }, [setAstro]);

  return (
    <div className="space-y-8">
      <AstroGuide />
      <h1 className="text-3xl font-black">Acerca de esta app</h1>

      <section className="rounded-3xl border border-edge bg-card p-6">
        <h2 className="mb-2 text-xl font-extrabold">Empezar de nuevo</h2>
        <p className="mb-4 text-ink-soft">
          Tu avance se guarda solo en esta computadora. Si quieres, puedes borrarlo y empezar otra vez.
        </p>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          disabled={teacherMode}
          className="inline-flex items-center gap-2 rounded-2xl border-2 border-alert/60 px-5 py-3 font-extrabold text-alert transition hover:bg-alert/10 disabled:opacity-40"
        >
          <RotateCcw size={20} aria-hidden="true" /> Empezar de nuevo
        </button>
      </section>

      <ExitConfirmModal
        open={confirmReset}
        message={ASTRO.resetConfirm.text}
        stayLabel="No, mejor no"
        leaveLabel="Sí, borrar todo"
        onStay={() => setConfirmReset(false)}
        onLeave={() => {
          resetProgress();
          setConfirmReset(false);
          navigate('/');
        }}
      />
    </div>
  );
}
