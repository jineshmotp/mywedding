/** A flame with its glow. Its size follows the font size of the place it sits in. */
export function Flame({ style }: { style?: React.CSSProperties }) {
  return (
    <span className="flame" style={style} aria-hidden="true">
      <i />
    </span>
  );
}

/** The tall brass lamp. The three flames sit on its cups. */
export function BrassLamp({ className = '' }: { className?: string }) {
  return (
    <span className={`brass-lamp ${className}`} aria-hidden="true">
      <img src="/scene/lamp.webp" width={320} height={600} alt="" />
      <Flame style={{ left: '13%', top: '31%' }} />
      <Flame style={{ left: '50%', top: '11%' }} />
      <Flame style={{ left: '87%', top: '31%' }} />
    </span>
  );
}
