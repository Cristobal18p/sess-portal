import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { MISSIONS } from '../../data/missionsData';
import { MISSION_IDS, STOP_BY_ID } from '../../data/routeData';
import { ASTRO } from '../../data/astroLines';
import SpeakButton from '../ui/SpeakButton';
import RichText from '../ui/RichText';
import OptionalTag from '../ui/OptionalTag';
import PlanetPhoto from './PlanetPhoto';
import { CURIOUS_BADGE, TOTAL_MATERIALS, countOpened } from '../../data/materialsData';

// Panel lateral con las tarjetas descubiertas. Las que faltan se ven como "¿?" con una pista.
// Arriba, las insignias (por ahora: Explorador curioso, por abrir todos los materiales del equipo).
export default function DiscoveryJournal({ open, onClose }) {
  const { progress, totalDiscoveries, catalogDiscoveries } = useSession();
  const closeRef = useRef(null);
  const opened = countOpened(progress.extrasOpened);

  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="journal-title">
      <button type="button" className="absolute inset-0 bg-space/70" onClick={onClose} aria-label="Cerrar diario" />
      <aside className="animate-pop relative flex h-full w-full max-w-md flex-col border-l border-edge bg-space shadow-2xl">
        <div className="flex items-center gap-3 border-b border-edge px-5 py-4">
          <span className="text-3xl" aria-hidden="true">
            📓
          </span>
          <div className="flex-1">
            <h2 id="journal-title" className="text-xl font-extrabold">
              Mi diario de descubrimientos
            </h2>
            <p className="text-sm text-ink-soft">
              {totalDiscoveries} de {catalogDiscoveries} descubiertos
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-card hover:bg-edge"
            aria-label="Cerrar diario"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          <section aria-label="Insignias">
            <h3 className="mb-2 flex items-center gap-2 font-extrabold text-astro">
              🎖️ Insignias <OptionalTag />
            </h3>
            {opened === TOTAL_MATERIALS ? (
              <p className="flex items-center gap-3 rounded-2xl border-2 border-success/60 bg-success/10 p-3 font-bold">
                <span className="text-3xl" aria-hidden="true">
                  {CURIOUS_BADGE.emoji}
                </span>
                <span>
                  {CURIOUS_BADGE.title}
                  <span className="block text-sm font-semibold text-ink-soft">Abriste todos los materiales del equipo.</span>
                </span>
              </p>
            ) : (
              <p className="flex items-center gap-3 rounded-2xl border border-dashed border-edge p-3 text-ink-soft">
                <span className="text-2xl" aria-hidden="true">
                  🔒
                </span>
                <span>
                  <strong className="text-ink">{CURIOUS_BADGE.title}</strong>: abre los {TOTAL_MATERIALS} materiales ({opened}/{TOTAL_MATERIALS})
                </span>
              </p>
            )}
          </section>

          {catalogDiscoveries === 0 && <p className="rounded-2xl border border-edge bg-card p-4 text-ink-soft">{ASTRO.journalEmpty.text}</p>}

          {MISSION_IDS.map((id) => {
            const mission = MISSIONS[id];
            if (!mission.discoveries.length) return null;
            const found = progress.missions[id].discoveries;
            const stop = STOP_BY_ID[id];
            return (
              <section key={id} aria-label={stop.title}>
                <h3 className="mb-2 flex items-center gap-2 font-extrabold" style={{ color: stop.color }}>
                  <span aria-hidden="true">{stop.emoji}</span> {stop.title}
                  <span className="ml-auto text-sm font-bold text-ink-soft">
                    {found.length}/{mission.discoveries.length}
                  </span>
                </h3>
                <ul className="grid gap-2">
                  {mission.discoveries.map((d) =>
                    found.includes(d.id) ? (
                      <li key={d.id} className="flex items-start gap-3 rounded-2xl border border-edge bg-card p-3">
                        {d.body ? (
                          <PlanetPhoto body={d.body} size={48} />
                        ) : (
                          <span className="text-2xl" aria-hidden="true">
                            {d.icon}
                          </span>
                        )}
                        <div className="flex-1">
                          <p className="font-bold">
                            <RichText text={d.title} />
                          </p>
                          <p className="text-ink-soft">
                            <RichText text={d.text} />
                          </p>
                        </div>
                        <SpeakButton text={`${d.title}. ${d.text}`} size="sm" />
                      </li>
                    ) : (
                      <li key={d.id} className="flex items-center gap-3 rounded-2xl border border-dashed border-edge p-3 text-ink-soft">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-card font-extrabold" aria-hidden="true">
                          ?
                        </span>
                        <p className="flex-1 text-sm">{d.journalHint}</p>
                      </li>
                    ),
                  )}
                </ul>
              </section>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
