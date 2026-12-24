import { useRef } from 'react';
import type { WeddingData } from '../data/weddingContent';
import { useFitText } from '../lib/useFitText';

/** One leaf, two families: the midrib is where they meet, and the thread runs along it. */
export function Families({ data }: { data: WeddingData }) {
  return (
    <section className="families">
      <span className="rib" data-thread="rib" aria-hidden="true" />
      <Family person={data.groom} side="groom" />
      <Family person={data.bride} side="bride" />
    </section>
  );
}

function Family({ person, side }: { person: WeddingData['groom']; side: 'groom' | 'bride' }) {
  const name = useRef<HTMLHeadingElement>(null);
  useFitText(name, person.name);
  return (
    <div className={`family family-${side}`}>
      <h2 ref={name}>
        {person.name} <small>{person.sub}</small>
      </h2>
      <p className="parents">{person.parents}</p>
      <p>{person.residence}</p>
    </div>
  );
}
