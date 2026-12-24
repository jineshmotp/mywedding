import { useState } from 'react';
import { MessageCircle, Phone, Share2 } from 'lucide-react';
import { phoneLinksLive, ui, type Language, type WeddingData } from '../data/weddingContent';
import { Backdrop } from './Backdrop';
import { Gatehouse } from './Gatehouse';
import { dateText } from '../lib/eventTime';

export function Closing({ data, lang }: { data: WeddingData; lang: Language }) {
  const [copy, setCopy] = useState<'idle' | 'copied' | 'manual'>('idle');
  const words = ui[lang];
  const date = dateText(lang);
  const link = `${location.origin}${location.pathname}`;

  const share = async () => {
    const title = `${data.groom.name}, ${data.bride.name} | ${words.pageTitle}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, text: `${title}, ${date.day} ${date.monthYear}`, url: link });
        return;
      } catch (error) {
        // Closing the share sheet is a choice, not a failure.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(link);
      setCopy('copied');
    } catch {
      setCopy('manual');
    }
  };

  return (
    <section className="closing">
      <div className="contacts">
        <h2>{data.rsvp.title}</h2>
        <ul>
          {data.rsvp.contacts.map(contact => {
            const digits = contact.phone.replace(/\D/g, '');
            return (
              <li key={contact.phone}>
                <span className="contact-name">{contact.name}</span>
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
      <div className="farewell outside">
        <Backdrop />
        <Gatehouse />
        <div className="farewell-words">
        <p className="farewell-note">{data.rsvp.note}</p>
        <p>{data.invitationText.closing}</p>
        <button type="button" className="share" onClick={share}>
          <Share2 size={20} aria-hidden="true" />
          {data.buttons.share}
        </button>
        <p className="share-result" role="status">
          {copy === 'copied' && words.copied}
          {copy === 'manual' && (
            <>
              {words.copyThis}: <span className="share-link">{link}</span>
            </>
          )}
        </p>
        </div>
      </div>
    </section>
  );
}
