import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { MISSION_IDS, STOPS, TOTAL_STARS } from '../data/routeData';
import { TOTAL_DISCOVERIES } from '../data/missionsData';
import { ASTRO } from '../data/astroLines';

// ---------------------------------------------------------------------------
// Estado
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'sess-progress-v1';
const VERSION = 1;
const PASSING_SCORE = 7;

const newMission = () => ({
  step: 1, // paso más avanzado alcanzado (1–4)
  stars: 0, // niveles superados (0–3)
  discoveries: [],
  curiosity: null, // respuesta a la pregunta del Despegue
  changedMind: null, // respuesta del Cierre
  completed: false,
});

const createProgress = () => ({
  version: VERSION,
  missions: Object.fromEntries(MISSION_IDS.map((id) => [id, newMission()])),
  activityDone: false,
  bestExamScore: null,
  extrasOpened: [],
  guide: { onboardingDone: false, voiceOn: true, seenDemos: [], fontScale: 1 },
});

const initialAstro = { mood: 'idle', text: ASTRO.hello.text, id: ASTRO.hello.id, key: 0 };

// ---------------------------------------------------------------------------
// Persistencia (solo progreso; nunca datos personales)
// ---------------------------------------------------------------------------

function storageAvailable() {
  try {
    const probe = '__sess_probe__';
    window.localStorage.setItem(probe, probe);
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.version !== VERSION) return null;
    // Mezcla defensiva con el estado inicial por si faltan campos
    const base = createProgress();
    return {
      ...base,
      ...data,
      missions: Object.fromEntries(
        MISSION_IDS.map((id) => [id, { ...base.missions[id], ...(data.missions?.[id] ?? {}) }]),
      ),
      guide: { ...base.guide, ...(data.guide ?? {}) },
    };
  } catch {
    return null;
  }
}

function readTeacherMode() {
  try {
    return new URLSearchParams(window.location.search).get('docente') === '1';
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

function updateMission(state, missionId, patch) {
  const current = state.progress.missions[missionId];
  if (!current) return state;
  const next = typeof patch === 'function' ? patch(current) : { ...current, ...patch };
  return {
    ...state,
    progress: { ...state.progress, missions: { ...state.progress.missions, [missionId]: next } },
  };
}

function updateGuide(state, patch) {
  return { ...state, progress: { ...state.progress, guide: { ...state.progress.guide, ...patch } } };
}

function reducer(state, action) {
  switch (action.type) {
    case 'DISCOVER':
      return updateMission(state, action.missionId, (m) =>
        m.discoveries.includes(action.discoveryId)
          ? m
          : { ...m, discoveries: [...m.discoveries, action.discoveryId] },
      );
    case 'REACH_STEP':
      return updateMission(state, action.missionId, (m) => ({ ...m, step: Math.max(m.step, action.step) }));
    case 'SET_CURIOSITY':
      return updateMission(state, action.missionId, { curiosity: action.answer });
    case 'COMPLETE_LEVEL':
      return updateMission(state, action.missionId, (m) => ({ ...m, stars: Math.max(m.stars, action.level) }));
    case 'COMPLETE_CLOSING':
      return updateMission(state, action.missionId, { changedMind: action.changedMind, completed: true, step: 4 });
    case 'COMPLETE_ACTIVITY':
      return { ...state, progress: { ...state.progress, activityDone: true } };
    case 'SET_EXAM_SCORE': {
      const best = Math.max(state.progress.bestExamScore ?? 0, action.score);
      return { ...state, progress: { ...state.progress, bestExamScore: best } };
    }
    case 'OPEN_EXTRA':
      return state.progress.extrasOpened.includes(action.extraId)
        ? state
        : { ...state, progress: { ...state.progress, extrasOpened: [...state.progress.extrasOpened, action.extraId] } };
    case 'FINISH_ONBOARDING':
      return updateGuide(state, { onboardingDone: true });
    case 'SET_VOICE':
      return updateGuide(state, { voiceOn: action.on });
    case 'MARK_DEMO_SEEN':
      return state.progress.guide.seenDemos.includes(action.simId)
        ? state
        : updateGuide(state, { seenDemos: [...state.progress.guide.seenDemos, action.simId] });
    case 'SET_FONT_SCALE':
      return updateGuide(state, { fontScale: Math.min(1.3, Math.max(0.9, action.scale)) });
    case 'SET_ASTRO':
      return {
        ...state,
        astro: { mood: action.mood, text: action.text, id: action.id ?? null, key: state.astro.key + 1 },
      };
    case 'RESET_PROGRESS':
      return { ...state, progress: createProgress(), astro: { ...initialAstro, key: state.astro.key + 1 } };
    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Selectores
// ---------------------------------------------------------------------------

function isStopCompleted(progress, stopId) {
  if (MISSION_IDS.includes(stopId)) return progress.missions[stopId].completed;
  if (stopId === 'activity') return progress.activityDone;
  if (stopId === 'exam') return (progress.bestExamScore ?? 0) >= PASSING_SCORE;
  return false;
}

function buildSelectors(progress, teacherMode) {
  const totalStars = MISSION_IDS.reduce((sum, id) => sum + progress.missions[id].stars, 0);
  const totalDiscoveries = MISSION_IDS.reduce((sum, id) => sum + progress.missions[id].discoveries.length, 0);
  const completed = (stopId) => isStopCompleted(progress, stopId);

  const unlocked = (stopId) => {
    if (teacherMode) return true;
    const index = STOPS.findIndex((s) => s.id === stopId);
    if (index <= 0) return index === 0;
    return completed(STOPS[index - 1].id);
  };

  const currentStop = STOPS.find((s) => !completed(s.id)) ?? null;
  const routeComplete = MISSION_IDS.every((id) => progress.missions[id].completed) && progress.activityDone;
  const allDiscoveries = TOTAL_DISCOVERIES > 0 && totalDiscoveries >= TOTAL_DISCOVERIES;
  const certificateEligible =
    teacherMode ||
    (routeComplete && totalStars === TOTAL_STARS && allDiscoveries && (progress.bestExamScore ?? 0) >= PASSING_SCORE);

  return {
    totalStars,
    totalDiscoveries,
    catalogDiscoveries: TOTAL_DISCOVERIES,
    isStopCompleted: completed,
    isStopUnlocked: unlocked,
    currentStop,
    routeComplete,
    certificateEligible,
    hasProgress: progress.guide.onboardingDone || totalDiscoveries > 0 || totalStars > 0,
  };
}

// ---------------------------------------------------------------------------
// Proveedor
// ---------------------------------------------------------------------------

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const envRef = useRef(null);
  if (envRef.current === null) {
    const teacherMode = readTeacherMode();
    const storageOk = storageAvailable();
    envRef.current = { teacherMode, storageOk };
  }
  const { teacherMode, storageOk } = envRef.current;

  const [state, dispatch] = useReducer(reducer, null, () => ({
    // En modo docente nunca se lee ni se escribe el progreso real del navegador
    progress: (!teacherMode && storageOk && loadProgress()) || createProgress(),
    astro: initialAstro,
  }));

  // Guardado con pequeña espera para no escribir en cada clic
  useEffect(() => {
    if (teacherMode || !storageOk) return undefined;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
      } catch {
        /* almacenamiento lleno o bloqueado: la app sigue en memoria */
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [state.progress, teacherMode, storageOk]);

  // Escala de letra
  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', String(state.progress.guide.fontScale));
  }, [state.progress.guide.fontScale]);

  const setAstro = useCallback((mood, line) => {
    const payload = typeof line === 'string' ? { text: line, id: null } : line;
    dispatch({ type: 'SET_ASTRO', mood, text: payload.text, id: payload.id });
  }, []);

  const resetProgress = useCallback(() => {
    try {
      if (!teacherMode) window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* nada que borrar */
    }
    dispatch({ type: 'RESET_PROGRESS' });
  }, [teacherMode]);

  const value = useMemo(
    () => ({
      progress: state.progress,
      astro: state.astro,
      dispatch,
      setAstro,
      resetProgress,
      teacherMode,
      storageOk,
      ...buildSelectors(state.progress, teacherMode),
    }),
    [state, setAstro, resetProgress, teacherMode, storageOk],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession debe usarse dentro de <SessionProvider>');
  return ctx;
}

export { PASSING_SCORE };
