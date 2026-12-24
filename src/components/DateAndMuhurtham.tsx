import { useEffect, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import Counter from './reactbits/Counter';
import { ui, type Language, type WeddingData } from '../data/weddingContent';
import { calendarUrl, currentTime, dateText, eventStatus, muhurthamClock, muhurthamText } from '../lib/eventTime';

export function DateAndMuhurtham({ data, lang }: { data: WeddingData; lang: Language }) {
  const date = dateText(lang);
  const [status, setStatus] = useState(() => eventStatus(currentTime()));

  useEffect(() => {
    const timer = setInterval(() => setStatus(eventStatus(currentTime())), 1000);
    return () => clearInterval(timer);
  }, []);

  const words = ui[lang];
  return (
    <section className="date">
      <span className="gutter gutter-date" data-thread="down" aria-hidden="true" />
      <h2 className="date-line">
        <span className="date-day" data-thread="loop">
          {date.day}
        </span>
        <span className="date-rest">
          <span className="date-month">{date.monthYear}</span>
          <span>{date.weekday}</span>
          {data.date.malayalamEra && <span className="date-era">{data.date.malayalamEra}</span>}
        </span>
      </h2>

      <div className="muhurtham">
        <span className="gutter gutter-muhurtham" data-thread="down" aria-hidden="true" />
        <h3>{data.muhurtham.label}</h3>
        <p className="muhurtham-time">{muhurthamText(lang)}</p>
        <div className="muhurtham-line" aria-hidden="true">
          <span className="muhurtham-coil" data-thread="coil" />
          <span className="tick tick-a">{muhurthamClock.start}</span>
          <span className="tick tick-b">{muhurthamClock.end}</span>
        </div>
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
