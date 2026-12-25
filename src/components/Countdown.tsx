import { useEffect, useState } from 'react';
import Counter from './reactbits/Counter';
import { ui, type Language } from '../data/weddingContent';
import { currentTime, eventStatus } from '../lib/eventTime';

export function useEventStatus() {
  const [status, setStatus] = useState(() => eventStatus(currentTime()));
  useEffect(() => {
    const timer = setInterval(() => setStatus(eventStatus(currentTime())), 1000);
    return () => clearInterval(timer);
  }, []);
  return status;
}

/** Days, hours, minutes and seconds to the wedding; on the day and after it, a line instead. */
export function Countdown({ lang }: { lang: Language }) {
  const status = useEventStatus();
  const words = ui[lang];
  return (
    <div className="status" data-phase={status.phase}>
      {status.phase === 'today' && <p className="status-line">{words.today}</p>}
      {status.phase === 'after' && (
        <p className="status-line">
          {words.since} <Counter value={status.days} fontSize="1em" padding={12} fade={0} /> {words.days}
        </p>
      )}
      {status.phase === 'before' && (
        <dl className="countdown" aria-label={words.until}>
          {(['days', 'hours', 'minutes', 'seconds'] as const).map(unit => (
            <div key={unit}>
              <dt>{words[unit]}</dt>
              <dd>
                <Counter value={status[unit]} minDigits={unit === 'days' ? 1 : 2} direction="down" fontSize="1em" padding={12} fade={0} bounce={0} />
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
