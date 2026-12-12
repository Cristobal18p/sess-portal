import { useEffect, useId, useRef, useState } from 'react';
import { useSession } from '../../context/SessionContext';
import { GROUPS } from '../../data/planetsData';
import RichText from '../../components/ui/RichText';
import SpeakButton from '../../components/ui/SpeakButton';

// Nivel 3 · Planeta misterioso: planetas inventados; con sus pistas, llevarlos a su cápsula.

function MysteryDrawing({ look, name }) {
  const id = `mys${useId().replace(/:/g, '')}`;
  const r = 78 * look.size;
  const [c1, c2] = look.colors;
  return (
    <svg viewBox="0 0 220 220" className="h-full w-full" role="img" aria-label={`Dibujo del planeta ${name}`}>
      <defs>
        <radialGradient id={`${id}-g`} cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </radialGradient>
        <clipPath id={`${id}-c`}>
          <circle cx="110" cy="110" r={r} />
        </clipPath>
      </defs>
      <circle cx="110" cy="110" r={r + 10} fill={c1} opacity="0.12">
        <animate attributeName="r" values={`${r + 6};${r + 14};${r + 6}`} dur="3s" repeatCount="indefinite" />
      </circle>
      <circle cx="110" cy="110" r={r} fill={`url(#${id}-g)`} />
      <g clipPath={`url(#${id}-c)`}>
        {look.feature === 'mountains' &&
          [
            [70, 132, 26],
            [102, 122, 34],
            [138, 134, 24],
          ].map(([x, y, h]) => (
            <g key={x}>
              <path d={`M ${x - h} ${y + 6} L ${x} ${y - h} L ${x + h} ${y + 6} Z`} fill={c2} />
              <path d={`M ${x - h * 0.3} ${y - h * 0.62} L ${x} ${y - h} L ${x + h * 0.3} ${y - h * 0.62} Z`} fill="#F8FAFC" />
            </g>
          ))}
        {look.feature === 'volcano' && (
          <g>
            <path d="M 60 160 L 100 96 L 120 96 L 160 160 Z" fill={c2} />
            <ellipse cx="110" cy="97" rx="11" ry="4" fill="#FDE047" />
            <path d="M 104 100 Q 98 130 92 150 M 116 100 Q 124 128 130 150" stroke="#F97316" strokeWidth="5" fill="none" strokeLinecap="round" />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={110 + (i - 1) * 6} cy="84" r="7" fill="#CBD5E1" opacity="0.8">
                <animate attributeName="cy" values="88;46" dur="2.2s" begin={`${i * 0.7}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.8;0" dur="2.2s" begin={`${i * 0.7}s`} repeatCount="indefinite" />
              </circle>
            ))}
          </g>
        )}
        {look.feature === 'bands' &&
          [-0.55, -0.25, 0.05, 0.35, 0.62].map((k, i) => (
            <ellipse key={k} cx="110" cy={110 + r * k} rx={r * 1.1} ry={r * (i % 2 ? 0.07 : 0.11)} fill={c2} opacity="0.45" />
          ))}
        {look.feature === 'clouds' && (
          <g>
            {[-0.4, 0, 0.4].map((k) => (
              <path
                key={k}
                d={`M ${110 - r} ${110 + r * k} q ${r * 0.5} ${-r * 0.25} ${r} 0 t ${r} 0`}
                stroke="#F0FDF4"
                strokeWidth="9"
                fill="none"
                strokeLinecap="round"
                opacity="0.7"
              >
                <animateTransform attributeName="transform" type="translate" values="-20 0; 20 0; -20 0" dur="5s" repeatCount="indefinite" />
              </path>
            ))}
          </g>
        )}
      </g>
      <text x="110" y="214" textAnchor="middle" fontSize="16" fontWeight="900" fill="#FBBF24">
        Planeta {name}
      </text>
    </svg>
  );
}

export default function MysteryPlanet({ challenge, hintLevel, finished, onProgress, onMistake, onComplete, resetHints }) {
  const { setAstro } = useSession();
  const list = challenge.mysteries;
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState(null);
  const praise = useRef('');
  const m = list[index];

  useEffect(() => {
    const text = `${praise.current}Planeta ${m.name}: ${m.text}`;
    setAstro(praise.current ? 'celebrate' : 'idle', { id: praise.current ? null : m.id, text });
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (groupId) => {
    if (finished) return;
    onProgress();
    if (groupId !== m.answer) {
      setWrong(groupId);
      window.setTimeout(() => setWrong(null), 450);
      onMistake(m.why);
      return;
    }
    if (index === list.length - 1) {
      onComplete();
      return;
    }
    resetHints();
    praise.current = `¡Sí! ${m.name} va con los ${GROUPS[groupId].name.toLowerCase()}. `;
    setIndex((i) => i + 1);
  };

  const pointAt = hintLevel >= 3 && !finished ? m.answer : null;

  return (
    <div className="grid gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div key={m.id} className="animate-pop flex flex-col rounded-2xl border-2 border-astro/50 bg-space p-3 lg:min-h-0">
        <div className="flex items-start gap-3">
          <span className="text-3xl" aria-hidden="true">❓</span>
          <div className="flex-1">
            <p className="text-sm font-bold uppercase tracking-wide text-astro">
              Planeta misterioso {index + 1} de {list.length}
            </p>
            <p className="text-xl font-extrabold leading-snug">
              {finished ? '¡Resolviste los 4!' : <RichText text={m.text} />}
            </p>
          </div>
          {!finished && <SpeakButton text={`Planeta ${m.name}. ${m.text}`} />}
        </div>
        <div className="mx-auto aspect-square h-56 lg:h-auto lg:min-h-0 lg:flex-1">
          <MysteryDrawing look={m.look} name={m.name} />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2">
        {Object.values(GROUPS).map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => choose(g.id)}
            disabled={finished}
            className={`relative flex min-h-28 flex-col items-center justify-center gap-1 rounded-[2rem] border-4 bg-space p-4 transition hover:brightness-125 ${
              wrong === g.id ? 'animate-wrong' : pointAt === g.id ? 'animate-ring' : ''
            }`}
            style={{ borderColor: wrong === g.id ? '#FB7185' : pointAt === g.id ? g.color : '#334155' }}
          >
            {pointAt === g.id && (
              <span className="svg-bounce absolute -top-2 text-4xl" aria-hidden="true">
                👇
              </span>
            )}
            <span className="text-5xl" aria-hidden="true">{g.icon}</span>
            <span className="text-2xl font-black" style={{ color: g.color }}>
              {g.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
