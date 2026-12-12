import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { RefreshCw, Rocket } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { ASTRO } from '../data/astroLines';
import { MISSION_STEPS, STOPS } from '../data/routeData';
import { FUN_FACTS, GENERAL_GOAL, GOALS, STEP_INFO, TOPICS } from '../data/homeData';
import AstroAvatar from '../components/astro/AstroAvatar';
import OptionalTag from '../components/ui/OptionalTag';

// Página de inicio introductoria: portada, objetivos, temas del viaje, pasos de cada misión y datos curiosos.
// Sin voz (fuera de las misiones).

function StartButton({ label, onClick, glow = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${glow ? 'animate-glow ' : ''}inline-flex items-center gap-3 rounded-2xl bg-control px-7 py-4 text-2xl font-black text-space transition hover:brightness-110`}
    >
      <Rocket size={28} aria-hidden="true" />
      {label}
    </button>
  );
}

function Section({ id, title, children }) {
  return (
    <section aria-labelledby={id} className="space-y-4">
      <h2 id={id} className="text-2xl font-extrabold">
        {title}
      </h2>
      {children}
    </section>
  );
}

// Tarjeta "¿Sabías que…?": muestra la pregunta y al tocarla se voltea con la respuesta
function FactCard({ fact }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" aria-pressed={open} onClick={() => setOpen((o) => !o)} className="flip h-full min-h-40 w-full rounded-3xl text-left">
      <span className="flip-inner">
        <span aria-hidden={open} className="flex flex-col gap-2 rounded-3xl border border-edge bg-card p-4">
          <span className="text-4xl" aria-hidden="true">
            {fact.emoji}
          </span>
          <span className="text-lg font-extrabold leading-snug">{fact.question}</span>
          <span className="mt-auto flex items-center gap-1.5 text-sm font-bold text-control">
            <RefreshCw size={15} aria-hidden="true" /> Toca para ver la respuesta
          </span>
        </span>
        <span aria-hidden={!open} className="flip-back flex flex-col gap-2 rounded-3xl border-2 border-astro/60 bg-card p-4">
          <span className="text-4xl" aria-hidden="true">
            {fact.emoji}
          </span>
          <span className="text-lg font-semibold leading-snug">{fact.answer}</span>
          <span className="mt-auto flex items-center gap-1.5 text-sm font-bold text-astro">
            <RefreshCw size={15} aria-hidden="true" /> Toca para ver la pregunta
          </span>
        </span>
      </span>
    </button>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { progress, hasProgress, setAstro } = useSession();

  useEffect(() => {
    setAstro('idle', hasProgress ? ASTRO.welcomeBack : ASTRO.homeInvite);
  }, [hasProgress, setAstro]);

  const start = () => navigate(progress.guide.onboardingDone ? '/mapa' : '/bienvenida');
  const startLabel = hasProgress ? '¡Seguir explorando!' : '¡Comenzar!';

  return (
    <div className="space-y-12">
      {/* 1. Portada */}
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
          <p className="max-w-xl rounded-2xl border-l-4 border-astro bg-space/60 px-4 py-3 text-lg font-semibold">{GENERAL_GOAL}</p>
          <div>
            <StartButton label={startLabel} onClick={start} glow />
          </div>
        </div>
        <div className="mx-auto">
          <AstroAvatar mood="idle" size={210} />
        </div>
      </section>

      {/* 2. Objetivos */}
      <Section id="goals-title" title="¿Qué vas a aprender?">
        <ul className="grid gap-3 sm:grid-cols-2">
          {GOALS.map((g) => (
            <li key={g.id} className="flex items-center gap-4 rounded-2xl border border-edge bg-card p-4">
              <span className="text-4xl" aria-hidden="true">
                {g.emoji}
              </span>
              <p className="flex-1 text-lg font-semibold">{g.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 3. Temas del viaje */}
      <Section id="topics-title" title="Los temas de tu viaje">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STOPS.map((s) => (
            <li key={s.id} className="flex gap-3 rounded-2xl border border-edge bg-card p-4" style={{ borderTopColor: s.color, borderTopWidth: 4 }}>
              <span className="text-4xl" aria-hidden="true">
                {s.emoji}
              </span>
              <div className="flex-1">
                <p className="text-sm font-bold text-ink-soft">Parada {s.number}</p>
                <h3 className="text-lg font-extrabold leading-tight">{s.title}</h3>
                <p className="mt-1 font-bold" style={{ color: s.color }}>
                  {TOPICS[s.id].topic}
                </p>
                <p className="text-ink-soft">{TOPICS[s.id].doing}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* 4. Pasos de cada misión */}
      <Section id="steps-title" title="¿Cómo es cada misión?">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MISSION_STEPS.map((st) => (
            <li key={st.key} className="flex flex-col gap-1 rounded-2xl border border-edge bg-card p-4">
              <span className="flex items-center gap-2 text-lg font-extrabold">
                <span className="text-3xl" aria-hidden="true">
                  {st.emoji}
                </span>
                {st.number}. {st.title}
              </span>
              <p className="text-ink-soft">{STEP_INFO[st.key]}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* 5. Datos curiosos */}
      <Section id="facts-title" title="¿Sabías que…?">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FUN_FACTS.map((f) => (
            <li key={f.id}>
              <FactCard fact={f} />
            </li>
          ))}
        </ul>
      </Section>

      {/* 6. Materiales del equipo */}
      <section aria-labelledby="materials-title" className="flex flex-col items-center gap-4 rounded-3xl border border-edge bg-card p-6 sm:flex-row">
        <span className="text-5xl" aria-hidden="true">
          🧩
        </span>
        <div className="flex-1 text-center sm:text-left">
          <h2 id="materials-title" className="flex flex-wrap items-center justify-center gap-2 text-2xl font-extrabold sm:justify-start">
            Nuestros materiales <OptionalTag />
          </h2>
          <p className="text-ink-soft">
            Juegos extra, un crucigrama y una autoevaluación hechos por nuestro equipo. Son opcionales: úsalos si deseas descubrir más.
          </p>
        </div>
        <Link
          to="/materiales"
          className="rounded-2xl border-2 border-control px-5 py-3 text-lg font-extrabold text-control transition hover:bg-control/10"
        >
          Ver materiales
        </Link>
      </section>

      {/* 7. Llamada final */}
      <section className="flex flex-col items-center gap-4 rounded-3xl border border-edge bg-card/60 p-8 text-center">
        <AstroAvatar mood="celebrate" size={90} />
        <h2 className="text-3xl font-black">¿Listo para despegar?</h2>
        <StartButton label={startLabel} onClick={start} />
      </section>
    </div>
  );
}
