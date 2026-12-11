import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Rocket } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { ASTRO } from '../data/astroLines';
import { STOPS } from '../data/routeData';
import AstroAvatar from '../components/astro/AstroAvatar';
import SpeakButton from '../components/ui/SpeakButton';

const GOALS = [
  { emoji: '☀️', text: 'Reconocer al Sol y nombrar los 8 planetas en orden.' },
  { emoji: '🪨', text: 'Diferenciar los planetas de roca de los gigantes de gas.' },
  { emoji: '🌗', text: 'Explicar el día, la noche, las fases de la Luna y los eclipses.' },
  { emoji: '⚖️', text: 'Comparar el tamaño y la gravedad de los planetas.' },
];

export default function Home() {
  const navigate = useNavigate();
  const { progress, hasProgress, setAstro } = useSession();

  useEffect(() => {
    setAstro('idle', hasProgress ? ASTRO.welcomeBack : ASTRO.homeInvite);
  }, [hasProgress, setAstro]);

  const start = () => navigate(progress.guide.onboardingDone ? '/mapa' : '/bienvenida');

  return (
    <div className="space-y-10">
      {/* Portada */}
      <section className="grid items-center gap-8 rounded-3xl border border-edge bg-card/60 p-6 sm:p-10 md:grid-cols-[1fr_auto]">
        <div className="space-y-5">
          <p className="inline-block rounded-full bg-control/15 px-3 py-1 text-sm font-bold text-control">
            Para exploradores de 10 a 12 años · 5.º y 6.º grado
          </p>
          <h1 className="text-4xl font-black leading-tight sm:text-5xl">
            Explorando el <span className="text-astro">Sistema Solar</span>
          </h1>
          <p className="max-w-xl text-xl text-ink-soft">
            Viaja con Astro, prueba simulaciones y descubre cómo funciona nuestro vecindario en el espacio.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={start}
              className="animate-glow inline-flex items-center gap-3 rounded-2xl bg-control px-7 py-4 text-2xl font-black text-space transition hover:brightness-110"
            >
              <Rocket size={28} aria-hidden="true" />
              {hasProgress ? '¡Seguir explorando!' : '¡Comenzar!'}
            </button>
            <SpeakButton text="Explorando el Sistema Solar. Viaja con Astro, prueba simulaciones y descubre cómo funciona nuestro vecindario en el espacio." />
          </div>
        </div>
        <div className="mx-auto">
          <AstroAvatar mood="idle" size={210} />
        </div>
      </section>

      {/* Qué vas a aprender */}
      <section aria-labelledby="goals-title" className="space-y-4">
        <h2 id="goals-title" className="text-2xl font-extrabold">
          ¿Qué vas a aprender?
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {GOALS.map((g) => (
            <li key={g.text} className="flex items-center gap-4 rounded-2xl border border-edge bg-card p-4">
              <span className="text-4xl" aria-hidden="true">{g.emoji}</span>
              <p className="flex-1 text-lg font-semibold">{g.text}</p>
              <SpeakButton text={g.text} size="sm" />
            </li>
          ))}
        </ul>
      </section>

      {/* La ruta */}
      <section aria-labelledby="route-title" className="space-y-4">
        <h2 id="route-title" className="text-2xl font-extrabold">
          Tu ruta de exploración
        </h2>
        <ol className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {STOPS.map((s) => (
            <li key={s.id} className="rounded-2xl border border-edge bg-card p-4 text-center">
              <span className="text-3xl" aria-hidden="true">{s.emoji}</span>
              <p className="mt-1 text-sm font-bold text-ink-soft">Parada {s.number}</p>
              <p className="font-extrabold leading-tight">{s.title}</p>
            </li>
          ))}
        </ol>
        <p className="flex items-center gap-2 text-lg text-ink-soft">
          <span className="text-2xl" aria-hidden="true">🏅</span> Al final, ¡tu certificado de explorador!
        </p>
      </section>
    </div>
  );
}
