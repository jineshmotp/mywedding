import { ui, type Language, type WeddingData } from '../data/weddingContent';

export function Schedule({ data, lang }: { data: WeddingData; lang: Language }) {
  return (
    <section className="schedule">
      <span className="schedule-lead" data-thread="cross" aria-hidden="true" />
      <h2>{ui[lang].schedule}</h2>
      <ol>
        {data.timeline.map(item => (
          <li key={item.time}>
            <span className="twist" data-thread="twist" aria-hidden="true" />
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
