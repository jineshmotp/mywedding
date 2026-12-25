import { useRef } from 'react';
import gsap from 'gsap';
import { MessageCircle, Phone } from 'lucide-react';
import { useMotion } from '../lib/useMotion';
import { phoneLinksLive, type WeddingData } from '../data/weddingContent';

export function Closing({ data }: { data: WeddingData }) {
  const root = useRef<HTMLElement>(null);
  // The last words are uncovered from under the map.
  useMotion(root, () => {
    gsap.from('.contacts', { y: -130, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'clamp(top 30%)', scrub: true } });
  });
  return (
    <section ref={root} className="closing">
      <div className="contacts">
        <h2>{data.rsvp.title}</h2>
        <p>{data.rsvp.note}</p>
        <ul>
          {data.rsvp.contacts.map(contact => {
            const digits = contact.phone.replace(/\D/g, '');
            return (
              <li key={contact.phone}>
                <span>{contact.name}</span>
                <span className="contact-phone">{contact.phone}</span>
                {phoneLinksLive && (
                  <span className="contact-links">
                    <a href={`tel:+${digits}`} aria-label={`Call ${contact.name}`}>
                      <Phone size={20} aria-hidden="true" />
                    </a>
                    <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${contact.name}`}>
                      <MessageCircle size={20} aria-hidden="true" />
                    </a>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <p className="farewell">{data.invitationText.closing}</p>
    </section>
  );
}
