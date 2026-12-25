import { useRef } from 'react';
import gsap from 'gsap';
import { useMotion } from '../lib/useMotion';
import { ui, type Language, type WeddingData } from '../data/weddingContent';

export function Schedule({ data, lang }: { data: WeddingData; lang: Language }) {
  const root = useRef<HTMLElement>(null);
  // Each rule is drawn across as its line is reached.
  useMotion(root, () => {
    gsap.utils.toArray<HTMLElement>('li', root.current).forEach(item => {
      const timeline = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: item, start: 'top 98%', end: 'top 66%', scrub: 0.5 } });
      timeline.from(item.querySelector('.rule'), { scaleX: 0 }, 0).from(item.querySelector('div'), { x: 26 }, 0);
    });
  });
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
