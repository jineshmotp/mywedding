import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Flame } from './Flame';
import { ui, type Language, type WeddingData } from '../data/weddingContent';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** A dark passage with one clay lamp for each ceremony. Each lamp is lit when the visitor reaches it. */
export function Schedule({ data, lang }: { data: WeddingData; lang: Language }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('li', root.current).forEach(item => {
          const flame = item.querySelector('.flame');
          gsap.fromTo(flame, { scale: 0 }, { scale: 1, duration: 0.7, ease: 'back.out(2.4)', scrollTrigger: { trigger: item, start: 'top 72%', toggleActions: 'play none none reverse' } });
          gsap.fromTo(item, { '--lit': 0 }, { '--lit': 1, duration: 1, scrollTrigger: { trigger: item, start: 'top 72%', toggleActions: 'play none none reverse' } });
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
            <span className="niche" aria-hidden="true">
              <Flame />
              <img src="/scene/diya.webp" width={200} height={100} alt="" />
            </span>
            <p className="schedule-time">{item.time}</p>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
