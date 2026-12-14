import { useLayoutEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import Navbar from './Navbar';
import Footer from './Footer';
import DiscoveryJournal from '../mission/DiscoveryJournal';
import { stopSpeaking } from '../../hooks/useSpeech';

export default function Layout() {
  const [journalOpen, setJournalOpen] = useState(false);
  const { pathname } = useLocation();
  // Misiones y mapa: en computadora ocupan exactamente la ventana (sin desplazarse)
  const fit = /^\/(mision|mapa)/.test(pathname);

  // Al cambiar de pantalla: volver arriba y callar la voz anterior.
  // useLayoutEffect: debe correr ANTES de que la pantalla nueva empiece a hablar (si no, cortaría su primera frase).
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    stopSpeaking();
  }, [pathname]);

  return (
    <div className={`relative flex min-h-screen flex-col ${fit ? 'lg:h-dvh lg:min-h-0 lg:overflow-hidden' : ''}`}>
      <div className="starfield" aria-hidden="true" />
      <Navbar onOpenJournal={() => setJournalOpen(true)} />
      <main
        className={`relative z-10 mx-auto flex w-full flex-1 flex-col px-3 sm:px-4 ${fit ? 'max-w-7xl py-3 lg:min-h-0 lg:overflow-y-auto' : 'max-w-6xl py-6'}`}
      >
        <Outlet />
      </main>
      {!fit && <Footer />}
      <DiscoveryJournal open={journalOpen} onClose={() => setJournalOpen(false)} />
    </div>
  );
}
