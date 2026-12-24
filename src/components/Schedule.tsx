import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ui, type Language, type WeddingData } from '../data/weddingContent';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const PLATES = { music: 'nadaswaram', ring: 'thali', flower: 'garland', utensils: 'sadhya' };

/** The ceremonies laid out on one long banana leaf, a brass plate for each, served as the visitor reaches them. */
export function Schedule({ data, lang }: { data: WeddingData; lang: Language }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('li', root.current).forEach((item, i) => {
          const wide = window.matchMedia('(min-width: 960px)').matches;
          gsap.from(item.querySelector('.plate'), {
            scale: 0.55,
            rotation: -60,
            autoAlpha: 0,
            duration: 0.9,
            delay: wide ? i * 0.16 : 0,
            ease: 'power3.out',
            scrollTrigger: { trigger: item, start: 'top 78%' },
          });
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
            <img className="plate" src={`/scene/plate-${PLATES[item.iconName]}.webp`} width={400} height={400} alt="" />
            <p className="schedule-time">{item.time}</p>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
