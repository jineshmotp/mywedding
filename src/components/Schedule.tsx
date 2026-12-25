import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ui, type Language, type WeddingData } from '../data/weddingContent';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Schedule({ data, lang }: { data: WeddingData; lang: Language }) {
  const root = useRef<HTMLElement>(null);
  // Each rule is drawn across as its line is reached.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('.rule', root.current).forEach(rule => {
          gsap.from(rule, { scaleX: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: rule, start: 'top 88%' } });
        });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="schedule">
      <h2>{ui[lang].schedule}</h2>
      <ol>
        {data.timeline.map(item => (
          <li key={item.time}>
            <span className="rule" aria-hidden="true" />
            <p className="schedule-time">{item.time}</p>
            <div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
