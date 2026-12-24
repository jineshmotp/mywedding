import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import type { WeddingData } from '../data/weddingContent';
import { useFitText } from '../lib/useFitText';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Two folded kasavu cloths, one for each family. They come together as the visitor reaches them. */
export function Families({ data }: { data: WeddingData }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
        const meet = { trigger: root.current, start: 'top 85%', end: 'top 25%', scrub: 0.6 };
        gsap.fromTo('.family-groom', { xPercent: -14, rotation: -3 }, { xPercent: 0, rotation: 0, ease: 'none', scrollTrigger: meet });
        gsap.fromTo('.family-bride', { xPercent: 14, rotation: 3 }, { xPercent: 0, rotation: 0, ease: 'none', scrollTrigger: { ...meet } });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="families">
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
      <p className="family-role">{person.sub}</p>
      <h2 ref={name}>{person.name}</h2>
      <p className="parents">{person.parents}</p>
      <p>{person.residence}</p>
    </div>
  );
}
