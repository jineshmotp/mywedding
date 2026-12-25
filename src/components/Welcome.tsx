import { useEffect, useLayoutEffect, useRef, useState } from 'react';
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

  // One thread runs down the middle and becomes two; they draw the screen apart like a pair of doors.
  const doors = (gap: number) => {
    const left = 50 - gap * 50;
    const right = 50 + gap * 50;
    return `polygon(0% 0%, ${left}% 0%, ${left}% 100%, ${right}% 100%, ${right}% 0%, 100% 0%, 100% 100%, 0% 100%)`;
  };
  const press = contextSafe(() => {
    if (opening) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    setOpening(true);
    clearTimeout(fallback.current);
    gsap.killTweensOf('.welcome-screen');
    const width = window.innerWidth;
    const tl = gsap.timeline({ defaults: { duration: 1.05, ease: 'power3.inOut' }, onComplete: finish });
    tl.set('.door-thread', { autoAlpha: 1, x: 0, scaleY: 0 }, 0)
      .to('.door-thread', { scaleY: 1, duration: 0.45, ease: 'power2.in' }, 0)
      .fromTo('.welcome-screen', { clipPath: doors(0) }, { clipPath: doors(1) }, 0.42)
      .to('.door-thread.is-groom', { x: -width / 2 - 4 }, 0.42)
      .to('.door-thread.is-bride', { x: width / 2 + 4 }, 0.42)
      .to('.welcome-photo img', { scale: 1.12, duration: 1.45, ease: 'power2.in' }, 0)
      .from(document.querySelectorAll('.invite h1, .invite-words'), { y: 110, stagger: 0.1, duration: 0.9, ease: 'power3.out', clearProps: 'transform' }, 0.72);
    timeline.current = tl;
    // If the browser holds animation back, the invitation still opens.
    fallback.current = setTimeout(() => {
      tl.progress(1).kill();
      finish();
    }, 2900);
  });

  // Going back, the doors close again.
  const closeDoors = contextSafe(() => {
    const parts = gsap.utils.toArray<HTMLElement>('.welcome-screen, .door-thread, .welcome-photo img', root.current);
    gsap.killTweensOf(parts);
    gsap.set(parts, { clearProps: 'all' });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo('.welcome-screen', { clipPath: doors(1) }, { clipPath: doors(0), duration: 0.75, ease: 'power3.inOut', clearProps: 'clipPath' });
    fallback.current = setTimeout(() => gsap.set(parts, { clearProps: 'all' }), 1500);
  });
  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    if (wasOpen.current && !open) {
      closeDoors();
      root.current?.querySelector<HTMLElement>('.enter')?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open, closeDoors]);

  return (
    <div ref={root} className="welcome" hidden={open} inert={open}>
      <div className="welcome-screen">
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
      <span className="door-thread is-groom" aria-hidden="true" />
      <span className="door-thread is-bride" aria-hidden="true" />
    </div>
  );
}
