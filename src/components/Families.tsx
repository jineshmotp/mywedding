import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import type { WeddingData } from '../data/weddingContent';
import { useFitText } from '../lib/useFitText';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Two carved door leaves, one for each family. They close towards each other as they come into view. */
export function Families({ data }: { data: WeddingData }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
        const swing = { trigger: root.current, start: 'top 85%', end: 'top 25%', scrub: 0.6 };
        gsap.fromTo('.family-groom', { rotationY: 38 }, { rotationY: 0, ease: 'none', scrollTrigger: swing });
        gsap.fromTo('.family-bride', { rotationY: -38 }, { rotationY: 0, ease: 'none', scrollTrigger: { ...swing } });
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
      <span className="ring" aria-hidden="true" />
      <p className="family-role">{person.sub}</p>
      <h2 ref={name}>{person.name}</h2>
      <p className="parents">{person.parents}</p>
      <p>{person.residence}</p>
    </div>
  );
}
