import type { CSSProperties } from 'react';
import { Flame } from './Flame';

/** Where each palm stands: left in percent, size, turned over or not, only on wide screens or not. */
const PALMS = [
  { x: 2, size: 1.05 },
  { x: 21, size: 0.72, turned: true },
  { x: 82, size: 0.78 },
  { x: 101, size: 1.15, turned: true },
  { x: 11, size: 1.3, wide: true },
  { x: 90, size: 1.42, wide: true, turned: true },
  { x: 30, size: 0.62, wide: true },
  { x: 71, size: 0.66, wide: true, turned: true },
];
const LAMPS = Array.from({ length: 14 }, (_, i) => i);

/** Hills, palms and the garden wall with its row of clay lamps. Used at the gate and at the end. */
export function Backdrop({ lamps = true }: { lamps?: boolean }) {
  return (
    <div className="backdrop" aria-hidden="true">
      <svg className="hills" viewBox="0 0 1440 220" preserveAspectRatio="none">
        <path className="hill-far" d="M0 70C180 10 330 20 520 70S860 130 1050 70S1330 20 1440 60V220H0Z" />
        <path className="hill-near" d="M0 130C140 90 300 150 470 140S800 80 980 120S1290 170 1440 120V220H0Z" />
      </svg>
      <div className="palms">
        {PALMS.map(palm => (
          <img
            key={palm.x}
            className={palm.wide ? 'palm wide-only' : 'palm'}
            style={{ left: `${palm.x}%`, '--size': palm.size, '--turn': palm.turned ? -1 : 1 } as CSSProperties}
            src="/scene/palm.webp"
            width={650}
            height={950}
            alt=""
          />
        ))}
      </div>
      <div className="wall" />
      {lamps &&
        LAMPS.map(i => (
          <span key={i} className="diya" style={{ '--at': (i % 2 ? 1 : -1) * (216 + Math.floor(i / 2) * 66) } as CSSProperties}>
            <Flame />
            <img src="/scene/diya.webp" width={200} height={100} alt="" />
          </span>
        ))}
    </div>
  );
}
