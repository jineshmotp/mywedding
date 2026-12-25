import { useRef } from 'react';
import gsap from 'gsap';
import { Navigation } from 'lucide-react';
import { useMotion } from '../lib/useMotion';
import { ui, type Language, type WeddingData } from '../data/weddingContent';

export function Venue({ data, lang }: { data: WeddingData; lang: Language }) {
  const { venue } = data;
  const root = useRef<HTMLElement>(null);
  // The map opens from the point where the thread reaches it.
  useMotion(
    root,
    () => {
      gsap.fromTo('.venue-map', { clipPath: 'inset(0% 49% 100% 49%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power1.inOut', scrollTrigger: { trigger: '.venue-map', start: 'top 72%', end: 'top 30%', scrub: 0.5 } });
    },
    [lang],
  );
  return (
    <section ref={root} className="venue" id="venue">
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
