import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, CalendarDays, Clock, MapPin } from 'lucide-react';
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

  // The photograph on this screen is the same one the invitation begins with: it simply moves to its place there.
  const passage = () => {
    const photo = root.current?.querySelector<HTMLElement>('.welcome-photo');
    const slot = document.querySelector<HTMLElement>('.is-stage .invite-slot');
    const tl = gsap.timeline({ defaults: { duration: 1.05, ease: 'power3.inOut' } });
    if (!photo) return tl;
    const { left, top, width, height } = photo.getBoundingClientRect();
    tl.set(photo, { position: 'fixed', zIndex: 1, left, top, width, height, margin: 0, right: 'auto', bottom: 'auto' }, 0)
      .to('.welcome-info > *', { y: -50, opacity: 0, duration: 0.45, stagger: 0.04, ease: 'power2.in' }, 0)
      .to('.welcome-top', { opacity: 0, duration: 0.3 }, 0)
      .to('.welcome-shade', { opacity: 0, duration: 0.5, ease: 'power1.inOut' }, 0.05)
      .to('.welcome-air', { opacity: 0, duration: 0.6, ease: 'power1.inOut' }, 0.3);
    if (slot) {
      const place = slot.getBoundingClientRect();
      tl.to(
        photo,
        { left: place.left, top: place.top, width: place.width, height: place.height, borderRadius: getComputedStyle(slot).borderTopLeftRadius },
        0.2,
      ).to('.welcome-photo img', { objectPosition: getComputedStyle(slot).getPropertyValue('--focus') }, 0.2);
    } else {
      tl.to(photo, { opacity: 0, duration: 0.6 }, 0.4);
    }
    return tl;
  };
  const parts = '.welcome-air, .welcome-shade, .welcome-info, .welcome-info > *, .welcome-top, .welcome-photo, .welcome-photo img';
  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const press = contextSafe(() => {
    if (opening) return;
    if (still()) return finish();
    setOpening(true);
    clearTimeout(fallback.current);
    timeline.current?.kill();
    gsap.set(parts, { clearProps: 'all' });
    const tl = passage().from(
      document.querySelectorAll('.bar, .invite h1, .invite-words'),
      { y: 60, opacity: 0, stagger: 0.09, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity' },
      0.6,
    );
    tl.eventCallback('onComplete', finish);
    timeline.current = tl;
    // If the browser holds animation back, the invitation still opens.
    fallback.current = setTimeout(() => {
      tl.progress(1).kill();
      finish();
    }, 2700);
  });

  // Going back, the photograph returns.
  const comeBack = contextSafe(() => {
    gsap.set(parts, { clearProps: 'all' });
    if (still()) return;
    const tl = passage();
    const settle = () => {
      clearTimeout(fallback.current);
      tl.kill();
      gsap.set(parts, { clearProps: 'all' });
    };
    timeline.current = tl;
    tl.eventCallback('onReverseComplete', settle).progress(1).timeScale(1.25).reverse();
    fallback.current = setTimeout(settle, 2200);
  });
  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    if (wasOpen.current && !open) {
      comeBack();
      root.current?.querySelector<HTMLElement>('.enter')?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open, comeBack]);

  return (
    <div ref={root} className="welcome" hidden={open} inert={open}>
      <div className="welcome-screen">
        <div className="welcome-air" aria-hidden="true">
          <img src="./images/couple_main-640.webp" alt="" />
        </div>
        <div className={data.photos.hero.cut ? 'welcome-photo is-cut' : 'welcome-photo'}>
          <img
            src={data.photos.hero.cut ?? data.photos.hero.url}
            srcSet={
              data.photos.hero.cut
                ? './images/couple_main_cut-640.webp 640w, ./images/couple_main_cut.webp 1160w'
                : './images/couple_main-640.webp 640w, ./images/couple_main.webp 1160w'
            }
            sizes="(min-width: 900px) 50vw, 100vw"
            width={data.photos.hero.width}
            height={data.photos.hero.height}
            alt={`${data.groom.name}, ${data.bride.name}`}
          />
        </div>
        <div className="welcome-shade" aria-hidden="true" />
        <div className="welcome-top">
          <LanguageSwitch lang={lang} onLang={onLang} />
        </div>
        <div className="welcome-info">
          <p ref={names} className="names">
            <span>{data.groom.name}</span> <span>{data.bride.name}</span>
          </p>
          <ul className="facts">
            <li>
              <CalendarDays size={18} aria-hidden="true" />
              {date.day} {date.monthYear}, {date.weekday}
            </li>
            <li>
              <Clock size={18} aria-hidden="true" />
              {timeText(lang)}
            </li>
            <li>
              <MapPin size={18} aria-hidden="true" />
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
    </div>
  );
}
