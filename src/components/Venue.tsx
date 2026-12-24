import { Navigation } from 'lucide-react';
import { ui, type Language, type WeddingData } from '../data/weddingContent';

export function Venue({ data, lang }: { data: WeddingData; lang: Language }) {
  const { venue } = data;
  return (
    <section className="venue" id="venue">
      <span className="away" data-thread="off-left" aria-hidden="true" />
      <div className="venue-words">
        <h2>{ui[lang].venue}</h2>
        <p className="venue-name">{venue.name}</p>
        <p className="venue-hall">{venue.subVenue}</p>
        <address>
          {venue.address}
          <br />
          {venue.city}, {venue.state}
        </address>
        <p>{venue.landmark}</p>
        <a className="directions" href={venue.googleMapsUrl} target="_blank" rel="noopener noreferrer">
          <Navigation size={20} aria-hidden="true" />
          {data.buttons.getDirections}
        </a>
      </div>
      <iframe
        className="venue-map"
        key={lang}
        title={ui[lang].map}
        src={`https://maps.google.com/maps?q=${venue.mapsEmbedQuery}&hl=${lang}&z=16&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </section>
  );
}
