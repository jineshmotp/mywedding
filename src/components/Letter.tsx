import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { LanguageSwitch } from './LanguageSwitch';
import { Backdrop } from './Backdrop';
import { Gatehouse } from './Gatehouse';
import { ui, type Language, type WeddingData } from '../data/weddingContent';
import { useFitText } from '../lib/useFitText';
import { dateText } from '../lib/eventTime';
import './Letter.css';

gsap.registerPlugin(useGSAP);

const PETALS = Array.from({ length: 18 }, (_, i) => i);

interface Props {
  data: WeddingData;
  lang: Language;
  onLang: (lang: Language) => void;
  open: boolean;
  onOpened: () => void;
}

/**
 * A banana-leaf parcel, tied with turmeric thread and sealed. Breaking the seal slips the thread off, the leaf
 * folds back and a painted card rises out of it. The card grows
 * into the place it shows, the doors of the gatehouse swing in, and the visitor walks through.
 */
export function Letter({ data, lang, onLang, open, onOpened }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLParagraphElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const fallback = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [opening, setOpening] = useState(false);
  useFitText(names, data.groom.name + data.bride.name, 0.17);
  const date = dateText(lang);

  // The card is the full-screen scene itself, cut and shrunk to lie inside the letter.
  useLayoutEffect(() => {
    const lay = () => {
      const el = root.current;
      const letter = el?.querySelector<HTMLElement>('.letter');
      if (!el || !letter || el.hidden || timeline.current?.isActive()) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      const e = letter.offsetWidth / 300;
      const cutW = Math.min(w, h * 0.8);
      const cutH = (cutW * 300) / 262;
      const scale = (262 * e) / cutW;
      const middle = letter.offsetTop + (350 - 14 - 150) * e;
      el.style.setProperty('--card-scale', String(scale));
      el.style.setProperty('--card-y', `${middle - (h / 2 + (h - cutH / 2 - h / 2) * scale)}px`);
      el.style.setProperty('--cut-top', `${h - cutH}px`);
      el.style.setProperty('--cut-side', `${(w - cutW) / 2}px`);
    };
    lay();
    const observer = new ResizeObserver(lay);
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      clearTimeout(fallback.current);
    };
  }, [open]);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const near = () => {
          const door = root.current!.querySelector<HTMLElement>('.doorway')!;
          return Math.min(6, Math.max(window.innerWidth / door.offsetWidth, window.innerHeight / door.offsetHeight) * 1.05);
        };
        const rise = () => -root.current!.querySelector<HTMLElement>('.letter')!.offsetHeight * 0.52;
        timeline.current = gsap
          .timeline({ paused: true })
          // The seal breaks.
          .to('.seal-left', { x: -34, y: 70, rotation: -38, autoAlpha: 0, duration: 0.65, ease: 'power2.in' }, 0)
          .to('.seal-right', { x: 34, y: 84, rotation: 42, autoAlpha: 0, duration: 0.65, ease: 'power2.in' }, 0)
          // The thread slips off the leaf.
          .to('.tie-h', { scaleX: 0, duration: 0.5, ease: 'power2.in' }, 0.1)
          .to('.tie-v', { scaleY: 0, duration: 0.5, ease: 'power2.in' }, 0.15)
          // The names step aside for the flap and come back over the sky.
          .to('.cover-words', { opacity: 0, duration: 0.3, ease: 'none' }, 0.2)
          .to('.cover-words', { opacity: 1, duration: 0.45, ease: 'none' }, 2)
          // The flap lifts and falls behind the card.
          .to('.flap', { rotationX: 180, duration: 0.75, ease: 'power2.inOut' }, 0.3)
          .set('.flap', { zIndex: 2 }, 0.7)
          .to('.card', { '--rise': rise, duration: 0.85, ease: 'power2.out' }, 0.85)
          // The card becomes the place it shows.
          .set('.letter-back', { autoAlpha: 0 }, 1.5)
          .to('.letter-front, .flap-out, .flap-in, .corner', { autoAlpha: 0, duration: 0.4, ease: 'none' }, 1.5)
          .to('.card', { '--grown': 1, duration: 1.05, ease: 'power2.inOut' }, 1.5)
          .to('.door-left', { rotationY: 104, duration: 1.2, ease: 'power2.inOut' }, 2.45)
          .to('.door-right', { rotationY: -104, duration: 1.2, ease: 'power2.inOut' }, 2.45)
          .fromTo('.door-light', { opacity: 1 }, { opacity: 0, duration: 1, ease: 'power1.in' }, 2.6)
          .set('.petals', { autoAlpha: 1 }, 2.4)
          .fromTo(
            '.petals i',
            { y: 0, x: 0, rotation: 0 },
            {
              y: () => window.innerHeight * gsap.utils.random(0.3, 0.6),
              x: () => gsap.utils.random(-70, 70),
              rotation: () => gsap.utils.random(-300, 300),
              duration: () => gsap.utils.random(1.4, 2.2),
              ease: 'sine.in',
            },
            2.4,
          )
          .to('.cover-words, .cover-top, .cover-open', { autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, 3.2)
          .to('.scene', { scale: near, duration: 1.4, ease: 'power2.in' }, 3.15)
          .to(root.current, { opacity: 0, duration: 0.55, ease: 'none' }, 4.1)
          // The same photograph waits on the page below, so it is looked up globally.
          .fromTo(document.querySelectorAll('.hero-photo img'), { scale: 1.14 }, { scale: 1, duration: 1, ease: 'power2.out' }, 4.05);
        return () => {
          timeline.current = null;
        };
      });
    },
    { scope: root },
  );

  const finish = () => {
    clearTimeout(fallback.current);
    setOpening(false);
    onOpened();
  };

  const press = contextSafe(() => {
    const tl = timeline.current;
    if (!tl) return finish();
    if (opening) {
      // A second press goes straight in.
      tl.progress(1);
      return;
    }
    setOpening(true);
    tl.invalidate().eventCallback('onComplete', finish).play(0);
    // If the browser holds animation back, the invitation still opens.
    fallback.current = setTimeout(() => {
      timeline.current?.progress(1);
      finish();
    }, 6500);
  });

  // Going back folds the letter and seals it again.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) {
      timeline.current?.eventCallback('onComplete', null).pause(0);
      root.current?.querySelector<HTMLElement>('.cover-open')?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open]);

  return (
    <div ref={root} className="cover" hidden={open} inert={open}>
      <img className="corner corner-left" src="/scene/leaves.webp" width={650} height={575} alt="" />
      <img className="corner corner-right" src="/scene/leaves.webp" width={650} height={575} alt="" />

      <div className="letter" aria-hidden="true">
        <span className="letter-part letter-back" />
      </div>
      <div className="card" aria-hidden="true">
        <div className="scene">
          <Backdrop />
          <Gatehouse photo="/images/couple_1-640.webp" />
          <img className="leaves leaves-left" src="/scene/leaves.webp" width={650} height={575} alt="" />
          <img className="leaves leaves-right" src="/scene/leaves.webp" width={650} height={575} alt="" />
        </div>
      </div>
      <div className="letter letter-over" aria-hidden="true">
        <span className="letter-part letter-front" />
      </div>
      <div className="letter flap" aria-hidden="true">
        <span className="letter-part flap-out" />
        <span className="letter-part flap-in" />
      </div>
      {/* A press on the seal or the letter does the same as the button below. */}
      <div className="letter letter-press" aria-hidden="true" onClick={opening ? undefined : press}>
        <span className="tie tie-v" />
        <span className="tie tie-h" />
        <span className="seal seal-left" />
        <span className="seal seal-right" />
      </div>

      <div className="petals" aria-hidden="true">
        {PETALS.map(i => (
          <i key={i} style={{ left: `${(i * 41 + 7) % 98}%`, top: `${8 + ((i * 23) % 34)}%` } as CSSProperties} />
        ))}
      </div>
      <div className="cover-top">
        <LanguageSwitch lang={lang} onLang={onLang} />
      </div>
      <div className="cover-words">
        <p ref={names} className="cover-names">
          <span>{data.groom.name}</span> <span>{data.bride.name}</span>
        </p>
        <p className="cover-when">
          {date.day} {date.monthYear}, {date.weekday}
        </p>
      </div>
      <button type="button" className="cover-open" onClick={press}>
        {opening ? ui[lang].skip : data.buttons.viewInvite}
      </button>
    </div>
  );
}
