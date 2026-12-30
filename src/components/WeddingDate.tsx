import { useCallback, useRef, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { Countdown, useEventStatus } from './Countdown';
import { ScratchDate } from './ScratchDate';
import { throwPetals } from '../lib/petals';
import { ui, type Language, type WeddingData } from '../data/weddingContent';
import { calendarUrl, dateText, timeText } from '../lib/eventTime';

export function WeddingDate({ data, lang }: { data: WeddingData; lang: Language }) {
  const date = dateText(lang);
  const { phase } = useEventStatus();
  const [found, setFound] = useState(() => phase !== 'before' || window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const root = useRef<HTMLElement>(null);
  const words = ui[lang];
  const reveal = useCallback(() => {
    setFound(true);
    root.current?.closest<HTMLElement>('.invitation')?.classList.add('is-dated');
    const day = root.current?.querySelector<HTMLElement>('.day');
    if (day) throwPetals(day, 34);
  }, []);
  return (
    <section className={found ? 'date is-found' : 'date'} ref={root}>
      <h2 className="date-title">{words.when}</h2>
      <ScratchDate found={found} onFound={reveal}>
        <span className="day-text" aria-hidden={!found}>
          <span className="day-week">{date.weekday}</span>
          <strong>{date.day}</strong>
          <span className="month">{date.monthYear}</span>
        </span>
      </ScratchDate>
      <div className="date-more">
        <div className="date-before" inert={found}>
          <p>{words.scratch}</p>
          <button type="button" className="button" onClick={reveal}>
            {words.showDate}
          </button>
        </div>
        <div className="date-after" inert={!found} aria-live="polite">
          <p className="date-time">{timeText(lang)}</p>
          <Countdown lang={lang} />
          {phase === 'before' && (
            <a className="button calendar" href={calendarUrl(lang)} target="_blank" rel="noopener noreferrer">
              <CalendarPlus size={20} aria-hidden="true" />
              {data.buttons.addToCalendar}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
