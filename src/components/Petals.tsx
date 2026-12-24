const PETALS = Array.from({ length: 9 }, (_, i) => i);

/** A few petals drifting down behind the words. Still, and hidden, when motion is reduced. */
export function Petals() {
  return (
    <div className="drift" aria-hidden="true">
      {PETALS.map(i => (
        <i key={i} style={{ left: `${(i * 37 + 5) % 97}%`, animationDuration: `${17 + ((i * 5) % 12)}s`, animationDelay: `${-i * 3.7}s` }} />
      ))}
    </div>
  );
}
