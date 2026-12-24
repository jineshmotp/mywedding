import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import SlideCommit from './reactbits/SlideCommit';
import { LanguageSwitch } from './LanguageSwitch';
import type { Language, WeddingData } from '../data/weddingContent';
import { useFitText } from '../lib/useFitText';
import { dateText, muhurthamText } from '../lib/eventTime';

gsap.registerPlugin(useGSAP);

const BUDS = Array.from({ length: 16 }, (_, i) => i + 1);

interface Props {
  data: WeddingData;
  lang: Language;
  onLang: (lang: Language) => void;
  open: boolean;
  onOpened: () => void;
}

/** The parcel: one leaf tied with a turmeric thread. Pull (or tap) the knot and the leaf rolls up. */
export function LeafCover({ data, lang, onLang, open, onOpened }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const fallback = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [width, setWidth] = useState(() => Math.min(320, window.innerWidth - 72));
  const names = useRef<HTMLParagraphElement>(null);
  useFitText(names, data.groom.name + data.bride.name, 0.52);
  const date = dateText(lang);

  useEffect(() => {
    const measure = () => setWidth(Math.min(320, window.innerWidth - 72));
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('resize', measure);
      clearTimeout(fallback.current);
    };
  }, []);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const height = () => root.current!.offsetHeight;
        timeline.current = gsap
          .timeline({ paused: true, defaults: { ease: 'power2.inOut' } })
          .to('.tie-left', { xPercent: -110, rotation: -7, duration: 0.7, ease: 'power2.in' }, 0)
          .to('.tie-right', { xPercent: 110, rotation: 6, duration: 0.7, ease: 'power2.in' }, 0)
          .to('.cover-pull', { autoAlpha: 0, duration: 0.25 }, 0.1)
          // The garland opens and a few jasmine buds drop off it.
          .set('.fallen', { autoAlpha: 1 }, 0.15)
          .to(
            '.fallen i',
            {
              y: () => height() * gsap.utils.random(0.3, 0.6),
              x: () => gsap.utils.random(-50, 50),
              rotation: () => gsap.utils.random(-260, 260),
              duration: () => gsap.utils.random(0.9, 1.6),
              ease: 'power1.in',
            },
            0.15,
          )
          // Leaf edge and roll share one distance and one ease, so they never part.
          .fromTo('.cover-sheet', { '--rolled': '0%' }, { '--rolled': '120%', duration: 1.8 }, 0.45)
          .fromTo('.cover-roll', { y: 0 }, { y: () => -height() * 1.2, duration: 1.8 }, 0.45)
          .fromTo('.cover-roll', { scaleY: 0.2 }, { scaleY: 1, duration: 1.8, ease: 'power1.out' }, 0.45)
          // The photograph settles as the leaf leaves it. It belongs to the page below, so it is looked up globally.
          .fromTo(document.querySelectorAll('.hero-photo img'), { scale: 1.14 }, { scale: 1, duration: 1.7, ease: 'power2.out' }, 0.7);
        return () => {
          timeline.current = null;
        };
      });
    },
    { scope: root },
  );

  const finish = () => {
    clearTimeout(fallback.current);
    onOpened();
  };

  const untie = contextSafe(() => {
    const tl = timeline.current;
    if (!tl) return finish();
    tl.invalidate().eventCallback('onComplete', finish).play(0);
    // If the browser holds animation back, the invitation still opens.
    fallback.current = setTimeout(() => {
      timeline.current?.progress(1);
      finish();
    }, 3500);
  });

  // Going back to the start ties the parcel again.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) {
      timeline.current?.eventCallback('onComplete', null).pause(0);
      root.current?.style.setProperty('--pull', '0');
      root.current?.querySelector<HTMLElement>('.slide-commit__capsule')?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open]);

  const sag = (progress: number) => {
    root.current?.style.setProperty('--pull', progress.toFixed(3));
  };

  return (
    <div ref={root} className="cover" hidden={open} inert={open}>
      <div className="cover-sheet">
        <div className="cover-top">
          <LanguageSwitch lang={lang} onLang={onLang} />
        </div>
        <div className="cover-words">
          <p ref={names} className="names cover-names">
            <span>{data.groom.name}</span>
            <span>{data.bride.name}</span>
          </p>
          <p className="cover-when">
            <strong>
              {date.day} {date.monthYear}, {date.weekday}
            </strong>
            <br />
            {muhurthamText(lang)}
          </p>
          <p className="cover-where">
            {data.venue.name}, {data.venue.city}
          </p>
        </div>
        <div className="cover-tie">
          <span className="tie tie-left" aria-hidden="true" />
          <span className="tie tie-right" aria-hidden="true" />
          <span className="fallen" aria-hidden="true">
            {BUDS.map(bud => (
              <i key={bud} style={{ left: `${(bud * 37) % 97}%` }} />
            ))}
          </span>
          <div className="cover-pull">
            <SlideCommit
              key={open ? 'open' : 'closed'}
              label={data.buttons.viewInvite}
              doneLabel=""
              errorLabel=""
              onConfirm={untie}
              onProgress={sag}
              width={width}
              height={64}
              radius={32}
              holdMs={0}
              trackColor="#0f3219"
              handleColor="#f2b705"
              successColor="#f2b705"
              icon={<Knot />}
            />
          </div>
        </div>
      </div>
      <div className="cover-roll" aria-hidden="true" />
    </div>
  );
}

function Knot() {
  return (
    <svg width="38" height="38" viewBox="0 0 38 38" fill="none" stroke="#7a4a00" strokeWidth="2.4" strokeLinecap="round">
      <path d="M2 19c7 0 9-9 17-9s9 6 9 9-3 8-9 8-9-4-9-8 5-9 11-7 7 7 15 7" />
    </svg>
  );
}
