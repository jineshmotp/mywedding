import { useRef } from 'react';
import { Mail, MapPin } from 'lucide-react';
import ScrollReveal from './reactbits/ScrollReveal';
import { Backdrop } from './Backdrop';
import { LanguageSwitch } from './LanguageSwitch';
import { useFitText } from '../lib/useFitText';
import { dateText } from '../lib/eventTime';
import { ui, type Language, type WeddingData } from '../data/weddingContent';

interface Props {
  data: WeddingData;
  lang: Language;
  onLang: (lang: Language) => void;
  onClose: () => void;
}

/** Just inside the door: the couple in the garden, then the words of the invitation. */
export function Hero({ data, lang, onLang, onClose }: Props) {
  const { invitationText: text } = data;
  const date = dateText(lang);
  const names = useRef<HTMLHeadingElement>(null);
  useFitText(names, data.groom.name + data.bride.name);
  return (
    <>
      <section className="hero outside">
        <Backdrop />
        <div className="hero-bar">
          <button type="button" className="back" onClick={onClose}>
            <Mail size={18} aria-hidden="true" />
            {data.buttons.backToWelcome}
          </button>
          <LanguageSwitch lang={lang} onLang={onLang} />
        </div>
        <div className="hero-picture">
        <span className="hero-leaf" aria-hidden="true" />
        <div className="hero-photo">
          <img
            src={data.photos.hero.url}
            srcSet="/images/couple_1-640.webp 640w, /images/couple_1.webp 896w"
            sizes="(min-width: 960px) 40vw, 100vw"
            width={896}
            height={1200}
            alt={data.photos.hero.caption}
          />
        </div>
        </div>
        <div className="hero-words">
          <h1 ref={names} className="names" tabIndex={-1}>
            <span>{data.groom.name}</span> <span>{data.bride.name}</span>
          </h1>
          <p className="hero-when">
            {date.day} {date.monthYear}, {date.weekday}
          </p>
          <a className="hero-venue" href="#venue">
            <MapPin size={20} aria-hidden="true" />
            {ui[lang].seeVenue}
          </a>
        </div>
      </section>
      <section className="invite">
        <h2>{text.heading}</h2>
        <ScrollReveal key={lang} baseOpacity={0.65} baseRotation={0} enableBlur={false} stagger={0.12} containerClassName="invite-lead" wordAnimationEnd="bottom 75%">
          {text.lead}
        </ScrollReveal>
        <p>{text.body}</p>
      </section>
    </>
  );
}
