import { useRef, type CSSProperties } from 'react';
import { MapPin } from 'lucide-react';
import { useFitText } from '../lib/useFitText';
import type { WeddingData } from '../data/weddingContent';

function PersonName({ name }: { name: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useFitText(ref, name, 0.4);
  return <h2 ref={ref}>{name}</h2>;
}

/** The groom and the bride, each with a photograph of their own. */
export function People({ data }: { data: WeddingData }) {
  const people = [
    { ...data.groom, photo: data.photos.groom, focus: data.photos.groomFocus },
    { ...data.bride, photo: data.photos.bride, focus: data.photos.brideFocus },
  ];
  return (
    <section className="people">
      {people.map(person => (
        <article key={person.photo}>
          <div className="portrait" style={{ '--focus': person.focus } as CSSProperties}>
            <img src={person.photo} width={800} height={1000} alt={person.name} loading="lazy" />
          </div>
          <div className="person">
            <p className="person-role">{person.sub}</p>
            <PersonName name={person.name} />
            <div>
              <p>{person.parents}</p>
              <p className="person-home">
                <MapPin size={18} aria-hidden="true" />
                {person.residence}
              </p>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
