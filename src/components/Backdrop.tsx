import type { CSSProperties } from 'react';

/** Where each palm stands: left in percent, size, turned over or not, only on wide screens or not. */
const PALMS = [
  { x: 2, size: 1.02 },
  { x: 20, size: 0.7, turned: true },
  { x: 82, size: 0.76 },
  { x: 101, size: 1.1, turned: true },
  { x: 12, size: 1.24, wide: true },
  { x: 89, size: 1.3, wide: true, turned: true },
];

/** Far hills, palms and the garden wall. Used at the gate and around the invitation. */
export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <span className="hills" />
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
      <span className="wall" />
      <span className="lawn" />
    </div>
  );
}
