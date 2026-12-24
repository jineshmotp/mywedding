import type { WeddingData } from '../data/weddingContent';

/** One leaf, two families: the midrib is where they meet, and the thread runs along it. */
export function Families({ data }: { data: WeddingData }) {
  return (
    <section className="families">
      <span className="rib" data-thread="rib" aria-hidden="true" />
      {[data.groom, data.bride].map((person, i) => (
        <div className={i ? 'family family-bride' : 'family family-groom'} key={i}>
          <h2>
            {person.name} <small>{person.sub}</small>
          </h2>
          <p className="parents">{person.parents}</p>
          <p>{person.residence}</p>
        </div>
      ))}
    </section>
  );
}
