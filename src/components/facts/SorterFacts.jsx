import { useId } from 'react';
import { BODY_BY_ID, PLANETS, SUN } from '../../data/planetsData';
import { BodyGlyph, BodyGradients } from '../sims/BodyGlyph';
import PlanetCutaway from '../sims/PlanetCutaway';

// Mini animaciones de los descubrimientos de la Misión 2 (lienzo de 240 × 150, como en la Misión 1).

const MINI = {
  mercury: { x: 40, r: 4 },
  venus: { x: 55, r: 5.5 },
  earth: { x: 71, r: 6 },
  mars: { x: 86, r: 5 },
  jupiter: { x: 136, r: 15 },
  saturn: { x: 172, r: 10 },
  uranus: { x: 201, r: 8 },
  neptune: { x: 225, r: 8 },
};
const Y = 70;
const BELT_X = [98, 118];

function MiniRow({ label, focus, children }) {
  const prefix = `mini${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 240 150" className="h-full w-full" role="img" aria-label={label}>
      <BodyGradients prefix={prefix} />
      <BodyGlyph body={SUN} x={-22} y={Y} r={44} prefix={prefix} />
      {PLANETS.map((p) => (
        <g key={p.id} opacity={focus && !focus.includes(p.type) ? 0.3 : 1}>
          <BodyGlyph body={p} x={MINI[p.id].x} y={Y} r={MINI[p.id].r} prefix={prefix} />
        </g>
      ))}
      {children}
    </svg>
  );
}

function Bracket({ x1, x2, text, color }) {
  return (
    <g>
      <path d={`M ${x1} 98 v 8 H ${x2} v -8`} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <text x={(x1 + x2) / 2} y={124} textAnchor="middle" fontSize="13" fontWeight="900" fill={color}>
        {text}
      </text>
    </g>
  );
}

// 🪨 / 🌪️ Por dentro: el planeta que se escaneó (o uno de ejemplo)
function RockInside({ body }) {
  const planet = BODY_BY_ID[body] ?? BODY_BY_ID.earth;
  return <PlanetCutaway key={planet.id} planet={planet.type === 'rocky' ? planet : BODY_BY_ID.earth} />;
}
function GasInside({ body }) {
  const planet = BODY_BY_ID[body] ?? BODY_BY_ID.jupiter;
  return <PlanetCutaway key={planet.id} planet={planet.type === 'giant' ? planet : BODY_BY_ID.jupiter} />;
}

// ☀️ Los rocosos van cerca del Sol
function RockyNear() {
  return (
    <MiniRow label="Los cuatro planetas rocosos están cerca del Sol" focus={['rocky']}>
      {['mercury', 'venus', 'earth', 'mars'].map((id, i) => (
        <circle key={id} cx={MINI[id].x} cy={Y} r={MINI[id].r + 4} fill="none" stroke="#FBBF24" strokeWidth="1.5">
          <animate attributeName="opacity" values="0;1;0" dur="1.6s" begin={`${i * 0.2}s`} repeatCount="indefinite" />
        </circle>
      ))}
      <Bracket x1={34} x2={92} text="cerca del Sol" color="#FBBF24" />
    </MiniRow>
  );
}

// 🧊 Los gigantes van lejos, donde hace frío
function GiantsFar() {
  const flakes = [128, 150, 176, 196, 218];
  return (
    <MiniRow label="Los cuatro gigantes están lejos del Sol, donde hace frío" focus={['giant']}>
      {flakes.map((x, i) => (
        <text key={x} x={x} y={20} fontSize="10" textAnchor="middle" fill="#BAE6FD">
          ❄
          <animate attributeName="y" values="16;100" dur="2.6s" begin={`${i * 0.45}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;1;1;0" dur="2.6s" begin={`${i * 0.45}s`} repeatCount="indefinite" />
        </text>
      ))}
      <Bracket x1={120} x2={234} text="lejos y frío" color="#7DD3FC" />
    </MiniRow>
  );
}

// ☄️ El cinturón de asteroides separa los dos grupos
function BeltDivides() {
  const rocks = Array.from({ length: 16 }, (_, i) => ({
    x: BELT_X[0] + ((i * 37) % 20),
    y: 22 + ((i * 53) % 96),
    r: 1.2 + (i % 3) * 0.7,
  }));
  return (
    <MiniRow label="El cinturón de asteroides está entre los rocosos y los gigantes">
      <g>
        {rocks.map((k, i) => (
          <circle key={i} cx={k.x} cy={k.y} r={k.r} fill="#A8A29E" />
        ))}
        <animateTransform attributeName="transform" type="translate" values="0 0; 0 6; 0 0" dur="2.4s" repeatCount="indefinite" />
      </g>
      <rect x={BELT_X[0] - 3} y={14} width={BELT_X[1] - BELT_X[0] + 6} height={112} rx="8" fill="none" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="4 4" />
      <Bracket x1={34} x2={92} text="rocosos" color="#FBBF24" />
      <Bracket x1={124} x2={234} text="gigantes" color="#7DD3FC" />
      <text x={108} y={142} textAnchor="middle" fontSize="11" fontWeight="900" fill="#F1F5F9">
        cinturón
      </text>
    </MiniRow>
  );
}

export const SORTER_FACTS = {
  'sorter-rock': RockInside,
  'sorter-gas': GasInside,
  'sorter-near': RockyNear,
  'sorter-far': GiantsFar,
  'sorter-belt': BeltDivides,
};
