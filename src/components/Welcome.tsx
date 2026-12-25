import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import { Countdown } from './Countdown';
import { LanguageSwitch } from './LanguageSwitch';
import { useFitText } from '../lib/useFitText';
import { dateText, timeText } from '../lib/eventTime';
import type { Language, WeddingData } from '../data/weddingContent';

gsap.registerPlugin(useGSAP);

interface Props {
  data: WeddingData;
  lang: Language;
  onLang: (lang: Language) => void;
  open: boolean;
  onOpened: () => void;
}

/** First screen: the couple, their names, when and where, the countdown, and the way in. */
export function Welcome({ data, lang, onLang, open, onOpened }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLParagraphElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const fallback = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [opening, setOpening] = useState(false);
  useFitText(names, data.groom.name + data.bride.name, 0.34);
  const date = dateText(lang);

  const { contextSafe } = useGSAP({ scope: root });
  useEffect(() => () => clearTimeout(fallback.current), []);

  const finish = () => {
    clearTimeout(fallback.current);
    timeline.current = null;
    setOpening(false);
    onOpened();
  };

  // The album opens: side by side the two halves part, on a phone the page is turned upwards.
  const press = contextSafe(() => {
    if (opening) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    setOpening(true);
    const wide = window.matchMedia('(min-width: 900px), (orientation: landscape) and (min-width: 560px)').matches;
    const tl = gsap.timeline({ defaults: { duration: 0.95, ease: 'power3.inOut' }, onComplete: finish });
    if (wide) {
      tl.to(root.current, { backgroundColor: 'rgba(19,37,31,0)', duration: 0.01 }, 0).to('.welcome-info', { xPercent: -101 }, 0).to('.welcome-photo', { xPercent: 101 }, 0).to('.welcome-top', { autoAlpha: 0, duration: 0.3 }, 0);
    } else {
      tl.to(root.current, { yPercent: -101 }, 0).to('.welcome-photo img', { yPercent: 45 }, 0);
    }
    tl.from(document.querySelectorAll('.invite > *'), { y: 90, stagger: 0.07, duration: 0.8, ease: 'power3.out', clearProps: 'transform' }, 0.45);
    timeline.current = tl;
    // If the browser holds animation back, the invitation still opens.
    fallback.current = setTimeout(() => {
      tl.progress(1).kill();
      finish();
    }, 2600);
  });

  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open && root.current) {
      gsap.set([root.current, ...root.current.querySelectorAll('.welcome-info, .welcome-photo, .welcome-photo img, .welcome-top')], { clearProps: 'all' });
      root.current.querySelector<HTMLElement>('.enter')?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open]);

  return (
    <div ref={root} className="welcome" hidden={open} inert={open}>
      <div className="welcome-photo">
        <img
          src={data.photos.hero.url}
          srcSet="/images/couple_main-640.webp 640w, /images/couple_main.webp 1160w"
          sizes="(min-width: 900px) 54vw, 100vw"
          width={data.photos.hero.width}
          height={data.photos.hero.height}
          alt={`${data.groom.name}, ${data.bride.name}`}
        />
      </div>
      <div className="welcome-top">
        <LanguageSwitch lang={lang} onLang={onLang} />
      </div>
      <div className="welcome-info">
        <p ref={names} className="names">
          <span>{data.groom.name}</span> <span>{data.bride.name}</span>
        </p>
        <ul className="facts">
          <li>
            {date.day} {date.monthYear}, {date.weekday}
          </li>
          <li>{timeText(lang)}</li>
          <li>
            {data.venue.name}, {data.venue.address}
          </li>
        </ul>
        <Countdown lang={lang} />
        <button type="button" className="enter" onClick={press}>
          {data.buttons.viewInvite}
          <ArrowRight size={22} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
