import { Navigation } from 'lucide-react';
import { ui, type Language, type WeddingData } from '../data/weddingContent';

export function Venue({ data, lang, mapNeeded }: { data: WeddingData; lang: Language; mapNeeded: boolean }) {
  const { venue } = data;
  return (
    <section className="venue" id="venue">
      <div className="venue-words">
        <h2>{ui[lang].venue}</h2>
        <p className="venue-name">{venue.name}</p>
        <address>
          {venue.address}
          <br />
          {venue.city}, {venue.state}
        </address>
        <a className="button directions" href={venue.googleMapsUrl} target="_blank" rel="noopener noreferrer">
          <Navigation size={20} aria-hidden="true" />
          {data.buttons.getDirections}
        </a>
      </div>
      <div className="venue-map">
        {mapNeeded && (
          <iframe
            key={lang}
            title={ui[lang].map}
            src={`https://maps.google.com/maps?q=${venue.mapsEmbedQuery}&hl=${lang}&z=16&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
      </div>
    </section>
  );
}
