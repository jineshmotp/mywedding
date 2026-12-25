import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { MapPin } from 'lucide-react';
import { useFitText } from '../lib/useFitText';
import type { WeddingData } from '../data/weddingContent';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function PersonName({ name }: { name: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useFitText(ref, name, 0.4);
  return <h2 ref={ref}>{name}</h2>;
}

/** The groom and the bride, each with a photograph of their own. */
export function People({ data }: { data: WeddingData }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('.portrait img', root.current).forEach(img => {
          gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
        });
      });
    },
    { scope: root },
  );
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
