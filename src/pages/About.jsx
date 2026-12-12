import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useSession } from '../context/SessionContext';
import { ASTRO } from '../data/astroLines';
import AstroGuide from '../components/astro/AstroGuide';
import ExitConfirmModal from '../components/ui/ExitConfirmModal';
import NetworkDiagram from '../components/about/NetworkDiagram';
import { CREDITS, FOR_ALL, SAFETY } from '../data/aboutData';

// Acerca (Módulo 8): acceso y diagrama de conectividad, medidas de seguridad, accesibilidad, créditos y empezar de nuevo.
// Cubre el Módulo 3 del examen (telemática y redes). Sin voz (fuera de las misiones).

function CardGrid({ eyebrow, title, items }) {
  return (
    <section aria-labelledby={`t-${title.replace(/\s+/g, '-')}`}>
      <p className="text-sm font-bold uppercase tracking-wide text-control">{eyebrow}</p>
      <h2 id={`t-${title.replace(/\s+/g, '-')}`} className="mb-3 text-2xl font-extrabold">
        {title}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((c) => (
          <li key={c.id} className="flex flex-col gap-1 rounded-3xl border border-edge bg-card p-4">
            <span className="text-3xl" aria-hidden="true">
              {c.icon}
            </span>
            <h3 className="text-lg font-extrabold">{c.title}</h3>
            <p className="text-ink-soft">{c.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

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

      <section aria-labelledby="t-red" className="space-y-3 rounded-3xl border border-edge bg-card/60 p-4 sm:p-6">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-control">Diagrama de conectividad</p>
          <h2 id="t-red" className="text-2xl font-extrabold">
            ¿Cómo llega esta app a tu pantalla?
          </h2>
          <p className="mt-1 text-ink-soft">
            Solo necesitas un dispositivo con navegador, Internet y el enlace de la app. No hay que instalar nada ni crear cuenta.
          </p>
        </div>

        <NetworkDiagram />
      </section>

      <CardGrid eyebrow="Medidas de seguridad" title="Tu seguridad" items={SAFETY} />
      <CardGrid eyebrow="Accesibilidad" title="Para todos" items={FOR_ALL} />

      <section aria-labelledby="t-creditos" className="rounded-3xl border border-edge bg-card p-6">
        <h2 id="t-creditos" className="mb-3 text-2xl font-extrabold">
          Créditos
        </h2>
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
          {CREDITS.map((c) => (
            <div key={c.id} className="contents">
              <dt className="font-extrabold">{c.title}</dt>
              <dd className="text-ink-soft">{c.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-3xl border border-edge bg-card p-6">
        <h2 className="mb-2 text-xl font-extrabold">Empezar de nuevo</h2>
        <p className="mb-4 text-ink-soft">Tu avance se guarda solo en esta computadora. Si quieres, puedes borrarlo y empezar otra vez.</p>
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
