import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import Navbar from './Navbar';
import Footer from './Footer';
import DiscoveryJournal from '../mission/DiscoveryJournal';
import { stopSpeaking } from '../../hooks/useSpeech';

export default function Layout() {
  const [journalOpen, setJournalOpen] = useState(false);
  const { pathname } = useLocation();

  // Al cambiar de pantalla: volver arriba y callar la voz anterior
  useEffect(() => {
    window.scrollTo(0, 0);
    stopSpeaking();
  }, [pathname]);

  return (
    <div className="relative flex min-h-screen flex-col">
      <div className="starfield" aria-hidden="true" />
      <Navbar onOpenJournal={() => setJournalOpen(true)} />
      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <Footer />
      <DiscoveryJournal open={journalOpen} onClose={() => setJournalOpen(false)} />
    </div>
  );
}
