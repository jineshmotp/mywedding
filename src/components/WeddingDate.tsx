import { CalendarPlus } from 'lucide-react';
import { Countdown, useEventStatus } from './Countdown';
import type { Language, WeddingData } from '../data/weddingContent';
import { calendarUrl, dateText, timeText } from '../lib/eventTime';

export function WeddingDate({ data, lang }: { data: WeddingData; lang: Language }) {
  const date = dateText(lang);
  const { phase } = useEventStatus();
  return (
    <section className="date">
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
