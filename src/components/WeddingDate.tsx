import { useRef } from 'react';
import gsap from 'gsap';
import { CalendarPlus } from 'lucide-react';
import { Countdown, useEventStatus } from './Countdown';
import type { Language, WeddingData } from '../data/weddingContent';
import { useMotion } from '../lib/useMotion';
import { calendarUrl, dateText, timeText } from '../lib/eventTime';

export function WeddingDate({ data, lang }: { data: WeddingData; lang: Language }) {
  const date = dateText(lang);
  const { phase } = useEventStatus();
  const root = useRef<HTMLElement>(null);
  // The thread opens out into the red, and the big number rises into it.
  useMotion(root, () => {
    const timeline = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top 72%', end: 'top 22%', scrub: 0.5, invalidateOnRefresh: true } });
    // The strip starts as wide as the thread, exactly where the thread comes in.
    const strip = () => {
      const width = root.current?.offsetWidth || 1;
      const at = parseFloat(getComputedStyle(root.current!).getPropertyValue('--opens-at')) || width / 2;
      return `inset(0px ${width - at - 1.5}px 0px ${at - 1.5}px)`;
    };
    timeline.fromTo(root.current, { clipPath: strip }, { clipPath: 'inset(0px 0px 0px 0px)', ease: 'power2.in' }, 0).from('.day span', { yPercent: 55 }, 0).from('h2, .date-more', { autoAlpha: 0, duration: 0.15 }, 0.12).from('.date-more', { y: 70 }, 0);
  });
  return (
    <section ref={root} className="date">
      <h2>
        <span className="day">
          <span>{date.day}</span>
        </span>
        <span className="month">{date.monthYear}</span>
      </h2>
      <div className="date-more">
        <p className="date-time">
          {date.weekday}, {timeText(lang)}
        </p>
        <Countdown lang={lang} />
        {phase === 'before' && (
          <a className="button calendar" href={calendarUrl(lang)} target="_blank" rel="noopener noreferrer">
            <CalendarPlus size={20} aria-hidden="true" />
            {data.buttons.addToCalendar}
          </a>
        )}
      </div>
    </section>
  );
}
