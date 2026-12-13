import { FACT_VISUALS } from '../facts';
import SpeakButton from '../ui/SpeakButton';
import RichText from '../ui/RichText';
import PlanetPhoto from './PlanetPhoto';
import { PHOTOS } from '../../data/planetsData';

// Tarjeta visual de un descubrimiento: foto real + animación del dato + texto corto.
// fill: ocupa todo el alto disponible (la animación se ajusta). compact: sin animación (Cierre).
// body: cuerpo que se acaba de tocar (cambia la foto y la animación, por ejemplo el planeta escaneado).
export default function DiscoveryCard({ discovery, compact = false, fill = false, body }) {
  const Visual = FACT_VISUALS[discovery.id];
  const photoBody = body ?? discovery.body;
  if (compact) {
    // Cierre: foto a un lado y título + texto al otro, para que el paso quepa sin desplazarse
    return (
      <article className="animate-pop flex items-start gap-3 rounded-2xl border border-edge bg-space px-3 py-2.5">
        {photoBody ? (
          <PlanetPhoto body={photoBody} size={48} showCredit={false} />
        ) : (
          <span className="text-3xl" aria-hidden="true">
            {discovery.icon}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="font-extrabold leading-tight">
            <RichText text={discovery.title} />
          </h3>
          <p className="text-ink-soft leading-snug">
            <RichText text={discovery.text} />
          </p>
        </div>
        <SpeakButton text={`${discovery.title}. ${discovery.text}`} size="sm" />
      </article>
    );
  }
  return (
    <article className={`animate-pop flex flex-col gap-2 rounded-2xl border border-edge bg-space p-3 ${fill ? 'lg:h-full lg:gap-1.5 lg:p-2.5' : ''}`}>
      <header className="flex items-center gap-3">
        {photoBody ? (
          <PlanetPhoto body={photoBody} size={52} />
        ) : (
          <span className="text-4xl" aria-hidden="true">
            {discovery.icon}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-extrabold leading-tight">
            <RichText text={discovery.title} />
          </h3>
          {PHOTOS[photoBody] && <p className="text-[10px] font-semibold leading-tight text-ink-soft/80">Foto: {PHOTOS[photoBody].credit}</p>}
        </div>
      </header>
      {Visual && (
        <div className={`rounded-xl bg-card/70 p-1 ${fill ? 'lg:min-h-0 lg:flex-1' : ''}`}>
          <Visual body={body} />
        </div>
      )}
      <div className="flex items-start gap-2">
        <p className="flex-1 leading-snug text-ink-soft">
          <RichText text={discovery.text} />
        </p>
        <SpeakButton text={`${discovery.title}. ${discovery.text}`} size="sm" />
      </div>
    </article>
  );
}
