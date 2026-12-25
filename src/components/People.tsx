import { useRef } from 'react';
import gsap from 'gsap';
import { MapPin } from 'lucide-react';
import { useMotion } from '../lib/useMotion';
import { useFitText } from '../lib/useFitText';
import type { WeddingData } from '../data/weddingContent';

function PersonName({ name }: { name: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useFitText(ref, name, 0.4);
  return <h2 ref={ref}>{name}</h2>;
}

/** The groom and the bride, each with a photograph of their own. */
export function People({ data }: { data: WeddingData }) {
  const root = useRef<HTMLElement>(null);
  useMotion(root, () => {
    // They come in from either side and meet, while each photograph drifts inside its frame.
    gsap.utils.toArray<HTMLElement>('article', root.current).forEach((person, i) => {
      gsap.from(person, { xPercent: i % 2 ? 22 : -22, ease: 'none', scrollTrigger: { trigger: person, start: 'top bottom', end: 'top 35%', scrub: 0.6 } });
    });
    gsap.utils.toArray<HTMLElement>('.portrait img', root.current).forEach(img => {
      gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });
  const people = [
    { ...data.groom, photo: data.photos.groom },
    { ...data.bride, photo: data.photos.bride },
  ];
  return (
    <section ref={root} className="people">
      {people.map(person => (
        <article key={person.photo}>
          <div className="portrait">
            <img src={person.photo} width={800} height={1000} alt={person.name} loading="lazy" />
          </div>
          <div className="person">
            <PersonName name={person.name} />
            <div>
              <p className="person-role">{person.sub}</p>
              <p>{person.parents}</p>
              <p className="person-home">
                <MapPin size={16} aria-hidden="true" />
                {person.residence}
              </p>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
