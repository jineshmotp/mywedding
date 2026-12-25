import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CalendarPlus } from 'lucide-react';
import { Countdown, useEventStatus } from './Countdown';
import type { Language, WeddingData } from '../data/weddingContent';
import { calendarUrl, dateText, timeText } from '../lib/eventTime';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function WeddingDate({ data, lang }: { data: WeddingData; lang: Language }) {
  const date = dateText(lang);
  const { phase } = useEventStatus();
  const root = useRef<HTMLElement>(null);
  // The big number rises into its place as the page is scrolled.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.day span', { yPercent: 45, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 35%', scrub: 0.5 } });
      });
    },
    { scope: root },
  );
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
