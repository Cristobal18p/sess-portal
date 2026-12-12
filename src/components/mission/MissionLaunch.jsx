import { useEffect, useState } from "react";
import { useSession } from "../../context/SessionContext";
import { MISSIONS } from "../../data/missionsData";
import { STOP_BY_ID } from "../../data/routeData";
import AstroAvatar from "../astro/AstroAvatar";
import SpeakButton from "../ui/SpeakButton";
import RichText from "../ui/RichText";
import { plainText } from "../../data/glossary";
import { useNarration } from "../../hooks/useNarration";
import NextStepButton from "./NextStepButton";

// Paso 1 · Despegue: Astro cuenta una historia corta (3 escenas, cada una con su imagen) y hace una pregunta de curiosidad.
export default function MissionLaunch({ missionId, goNext }) {
  const { story, curiosity } = MISSIONS[missionId];
  const stop = STOP_BY_ID[missionId];
  const { progress, dispatch, setAstro } = useSession();
  const answer = progress.missions[missionId].curiosity;
  const [scene, setScene] = useState(answer ? story.frames.length : 0);
  const [broken, setBroken] = useState({});
  const asking = scene >= story.frames.length;
  // Cada escena puede tener su imagen; la pregunta usa la de la última escena.
  const frame = story.frames[Math.min(scene, story.frames.length - 1)];
  // Si la imagen de la escena no carga, se usa la general de la historia.
  const useFrameImg = frame.image && !broken[frame.image];
  const imgSrc = useFrameImg ? frame.image : story.image;
  const imgAlt = useFrameImg ? frame.imageAlt : story.imageAlt;
  const { narrate, speaking } = useNarration();

  useEffect(() => {
    if (!asking) narrate(story.frames[scene].text);
    else if (!answer) narrate(curiosity.question);
    setAstro(
      "idle",
      asking
        ? curiosity.question
        : story.frames[Math.min(scene, story.frames.length - 1)].text,
    );
  }, [scene]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (option) => {
    if (answer) return;
    dispatch({ type: "SET_CURIOSITY", missionId, answer: option.id });
    narrate(curiosity.reply.text);
  };

  const mood = answer && asking ? "celebrate" : asking ? "hint" : "idle";

  // En computadora el escenario ocupa todo el alto: la ilustración crece lo más posible
  // y el panel de Astro va a la derecha (pantallas anchas) o debajo (pantallas más altas).
  return (
    <div className="launch-stage">
      <div className="launch-layout grid gap-4">
        <div className="launch-figure-cell">
          <figure className="launch-figure relative w-full overflow-hidden rounded-3xl border-2 border-edge bg-card">
            {imgSrc && !broken[imgSrc] ? (
              <img
                key={imgSrc}
                src={imgSrc}
                alt={imgAlt}
                onError={() => setBroken((b) => ({ ...b, [imgSrc]: true }))}
                className="animate-fade aspect-video w-full object-cover"
              />
            ) : (
              <div
                role="img"
                aria-label={imgAlt}
                className="flex aspect-video w-full items-center justify-center text-7xl"
                style={{
                  background: `radial-gradient(circle at 70% 30%, ${stop.color}55, transparent 60%), #0F172A`,
                }}
              >
                {stop.emoji}
              </div>
            )}
            {!asking && (
              <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2 bg-gradient-to-t from-space/80 to-transparent pb-3 pt-6">
                {story.frames.map((f, i) => (
                  <span
                    key={f.id}
                    className={`h-2.5 rounded-full transition-all ${i === scene ? "w-7 bg-astro" : "w-2.5 bg-ink/40"}`}
                  />
                ))}
              </div>
            )}
          </figure>
        </div>

        <div className="launch-panel @container rounded-3xl border-2 border-edge bg-card p-5 @2xl:py-3">
          {!asking ? (
            <div className="flex h-full flex-col gap-4 @2xl:flex-row @2xl:items-center @2xl:gap-5">
              <div className="flex items-center gap-3 @2xl:shrink-0">
                <AstroAvatar mood={mood} talking={speaking} size={72} />
                <p className="text-sm font-bold uppercase tracking-wide text-ink-soft">
                  Escena {scene + 1} de {story.frames.length}
                </p>
              </div>
              <div className="flex flex-1 items-start gap-3 @2xl:items-center">
                <p className="flex-1 text-2xl font-bold leading-snug">
                  <RichText text={story.frames[scene].text} />
                </p>
                <SpeakButton text={story.frames[scene].text} />
              </div>
              <div className="mt-auto flex justify-end @2xl:mt-0 @2xl:shrink-0">
                <NextStepButton
                  label={
                    scene === story.frames.length - 1
                      ? "Responder"
                      : "Siguiente"
                  }
                  onClick={() => setScene((s) => s + 1)}
                />
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col gap-4 @2xl:flex-row @2xl:items-center @2xl:gap-5">
              <div className="flex items-center gap-3 @2xl:min-w-0 @2xl:flex-1">
                <AstroAvatar mood={mood} talking={speaking} size={56} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">
                    Antes de explorar…
                  </p>
                  <p className="text-xl font-extrabold leading-snug">
                    <RichText text={curiosity.question} />
                  </p>
                </div>
                <SpeakButton text={curiosity.question} />
              </div>
              <div className="flex flex-col gap-2 @2xl:w-52 @2xl:shrink-0">
                <div
                  className="grid grid-cols-3 gap-3"
                  role="radiogroup"
                  aria-label={plainText(curiosity.question)}
                >
                  {curiosity.options.map((o) => {
                    const picked = answer === o.id;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        role="radio"
                        aria-checked={picked}
                        disabled={Boolean(answer) && !picked}
                        onClick={() => choose(o)}
                        className={`rounded-2xl border-2 py-4 text-3xl font-black transition @2xl:py-3 ${
                          picked
                            ? "border-astro bg-astro/15 text-astro"
                            : "border-edge bg-space hover:border-control disabled:opacity-40"
                        }`}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
                <p
                  className={`text-sm ${answer ? "font-bold text-success" : "text-ink-soft"}`}
                >
                  {answer
                    ? curiosity.reply.text
                    : "No hay respuesta mala: es tu idea antes de explorar."}
                </p>
              </div>
              {answer && (
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 @2xl:mt-0 @2xl:shrink-0 @2xl:flex-col @2xl:items-end">
                  <NextStepButton label="¡A explorar!" onClick={goNext} small />
                  <button
                    type="button"
                    onClick={() => setScene(0)}
                    className="font-bold text-control hover:underline"
                  >
                    Ver la historia otra vez
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

MissionLaunch.ownGuide = true;
