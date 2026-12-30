import { MessageCircle, Phone } from 'lucide-react';
import { phoneLinksLive, type WeddingData } from '../data/weddingContent';

export function Closing({ data }: { data: WeddingData }) {
  return (
    <section className="closing">
      <div className={data.photos.hero.drawing ? 'closing-slot is-cut' : 'closing-slot'} aria-hidden="true" />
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
