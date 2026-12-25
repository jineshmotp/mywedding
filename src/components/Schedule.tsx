import { ui, type Language, type WeddingData } from '../data/weddingContent';

export function Schedule({ data, lang }: { data: WeddingData; lang: Language }) {
  return (
    <section className="schedule">
      <div className="schedule-head">
        <h2>{ui[lang].schedule}</h2>
      </div>
      <div className="schedule-list">
        <div className="schedule-line" aria-hidden="true" />
        <ol>
          {data.timeline.map(item => (
            <li key={item.time}>
              <p className="schedule-time">{item.time}</p>
              <div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
