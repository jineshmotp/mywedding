import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CalendarPlus } from 'lucide-react';
import Counter from './reactbits/Counter';
import { ui, type Language, type WeddingData } from '../data/weddingContent';
import { calendarUrl, currentTime, dateText, eventStatus, muhurthamText } from '../lib/eventTime';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function DateAndMuhurtham({ data, lang }: { data: WeddingData; lang: Language }) {
  const date = dateText(lang);
  const [status, setStatus] = useState(() => eventStatus(currentTime()));

  useEffect(() => {
    const timer = setInterval(() => setStatus(eventStatus(currentTime())), 1000);
    return () => clearInterval(timer);
  }, []);

  // The lotus leaf turns a little as it floats into view.
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.pad-leaf', { rotation: -50, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });
      });
    },
    { scope: root },
  );

  const words = ui[lang];
  return (
    <section ref={root} className="date wash">
      <h2 className="pad">
        <span className="pad-leaf" aria-hidden="true" />
        <span className="lotus lotus-a" aria-hidden="true" />
        <span className="lotus lotus-b" aria-hidden="true" />
        <span className="lotus lotus-c" aria-hidden="true" />
        <span className="date-day">{date.day}</span>
        <span className="date-month">{date.monthYear}</span>
        <span>{date.weekday}</span>
        {data.date.malayalamEra && <span className="date-era">{data.date.malayalamEra}</span>}
      </h2>

      <div className="muhurtham">
        <h3>{data.muhurtham.label}</h3>
        <p className="muhurtham-time">{muhurthamText(lang)}</p>
      </div>

      <div className="status" data-phase={status.phase}>
        {status.phase === 'today' && <p className="status-today">{words.today}</p>}
        {status.phase === 'after' && (
          <p className="status-after">
            <span>{words.since}</span>
            <span className="status-count">
              <Counter value={status.days} fontSize="1em" padding={14} fade={0} /> <span>{words.days}</span>
            </span>
          </p>
        )}
        {status.phase === 'before' && (
          <>
            <p>{words.until}</p>
            <dl className="countdown">
              {(['days', 'hours', 'minutes', 'seconds'] as const).map(unit => (
                <div key={unit}>
                  <dt>{words[unit]}</dt>
                  <dd>
                    <Counter value={status[unit]} minDigits={unit === 'days' ? 1 : 2} direction="down" fontSize="1em" padding={14} fade={0} bounce={0} />
                  </dd>
                </div>
              ))}
            </dl>
            <a className="calendar" href={calendarUrl(lang)} target="_blank" rel="noopener noreferrer">
              <CalendarPlus size={20} aria-hidden="true" />
              {data.buttons.addToCalendar}
            </a>
          </>
        )}
      </div>
    </section>
  );
}
