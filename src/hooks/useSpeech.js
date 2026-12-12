import { useCallback, useSyncExternalStore } from 'react';
import { plainText } from '../data/glossary';

// Gestor único de voz para toda la app.
// Capa principal: voz del navegador (Chrome y Edge traen voces en español).
// Se elige la mejor voz disponible en este orden de preferencia.

const LANG_PRIORITY = ['es-PA', 'es-419', 'es-MX', 'es-US', 'es-CO', 'es-CR', 'es-ES'];
const QUALITY_HINTS = ['natural', 'online', 'google', 'neural'];

const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

let state = { speaking: false, supported: Boolean(synth), voice: null, hasSpanish: false };
const listeners = new Set();
let currentUtterance = null;

function emit(patch) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function scoreVoice(voice) {
  const lang = voice.lang.replace('_', '-');
  if (!lang.toLowerCase().startsWith('es')) return -1;
  const exact = LANG_PRIORITY.findIndex((l) => l.toLowerCase() === lang.toLowerCase());
  const langScore = exact >= 0 ? (LANG_PRIORITY.length - exact) * 10 : 1;
  const name = voice.name.toLowerCase();
  const quality = QUALITY_HINTS.some((q) => name.includes(q)) ? 5 : 0;
  return langScore + quality;
}

function pickVoice() {
  if (!synth) return;
  const voices = synth.getVoices();
  let best = null;
  let bestScore = -1;
  for (const v of voices) {
    const s = scoreVoice(v);
    if (s > bestScore) {
      best = v;
      bestScore = s;
    }
  }
  emit({ voice: bestScore >= 0 ? best : null, hasSpanish: bestScore >= 0 });
}

if (synth) {
  pickVoice();
  synth.addEventListener?.('voiceschanged', pickVoice);
}

// Limpia marcas del glosario, emojis y símbolos que la voz leería en voz alta
function cleanForSpeech(text) {
  return plainText(text)
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '')
    .replace(/[→←↺•·]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function speak(text, { onEnd } = {}) {
  if (!synth || !text) return;
  const clean = cleanForSpeech(text);
  if (!clean) return;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = state.voice?.lang ?? 'es-ES';
  if (state.voice) utterance.voice = state.voice;
  utterance.rate = 0.92;
  utterance.pitch = 1.05;
  utterance.onstart = () => emit({ speaking: true });
  const finish = () => {
    if (currentUtterance === utterance) {
      currentUtterance = null;
      emit({ speaking: false });
    }
    onEnd?.();
  };
  utterance.onend = finish;
  utterance.onerror = finish;
  currentUtterance = utterance;
  synth.speak(utterance);
  // Algunos navegadores quedan en pausa tras cambiar de pestaña
  if (synth.paused) synth.resume();
}

export function stopSpeaking() {
  if (!synth) return;
  currentUtterance = null;
  synth.cancel();
  emit({ speaking: false });
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getSnapshot = () => state;

export function useSpeech() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const say = useCallback((text, opts) => speak(text, opts), []);
  const stop = useCallback(() => stopSpeaking(), []);
  return { ...snapshot, speak: say, stop };
}
