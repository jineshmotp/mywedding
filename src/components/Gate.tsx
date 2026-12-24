import { useEffect, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { DoorOpen } from 'lucide-react';
import SlideCommit from './reactbits/SlideCommit';
import { LanguageSwitch } from './LanguageSwitch';
import { Backdrop } from './Backdrop';
import { BrassLamp } from './Flame';
import { ui, type Language, type WeddingData } from '../data/weddingContent';
import { useFitText } from '../lib/useFitText';
import { dateText } from '../lib/eventTime';
import './Gate.css';

gsap.registerPlugin(useGSAP);

const PETALS = Array.from({ length: 18 }, (_, i) => i);

interface Props {
  data: WeddingData;
  lang: Language;
  onLang: (lang: Language) => void;
  open: boolean;
  onOpened: () => void;
}

/** The gatehouse at dusk. Slide or tap the handle: the doors swing in and the visitor walks through. */
export function Gate({ data, lang, onLang, open, onOpened }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLParagraphElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const fallback = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const measureWidth = () => Math.min(310, window.innerWidth - 60);
  const [width, setWidth] = useState(measureWidth);
  useFitText(names, data.groom.name + data.bride.name, 0.17);
  const date = dateText(lang);

  useEffect(() => {
    const measure = () => setWidth(measureWidth());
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
        // How far to walk in: until the doorway fills the screen.
        const near = () => {
          const door = root.current!.querySelector<HTMLElement>('.doorway')!;
          return Math.min(6, Math.max(window.innerWidth / door.offsetWidth, window.innerHeight / door.offsetHeight) * 1.05);
        };
        timeline.current = gsap
          .timeline({ paused: true })
          .to('.cover-pull', { autoAlpha: 0, duration: 0.25 }, 0)
          .to('.door-left', { rotationY: 104, duration: 1.5, ease: 'power2.inOut' }, 0)
          .to('.door-right', { rotationY: -104, duration: 1.5, ease: 'power2.inOut' }, 0)
          .fromTo('.door-light', { opacity: 1 }, { opacity: 0, duration: 1.2, ease: 'power1.in' }, 0.25)
          .set('.petals', { autoAlpha: 1 }, 0.2)
          .fromTo(
            '.petals i',
            { y: 0, x: 0, rotation: 0 },
            {
              y: () => window.innerHeight * gsap.utils.random(0.3, 0.62),
              x: () => gsap.utils.random(-70, 70),
              rotation: () => gsap.utils.random(-300, 300),
              duration: () => gsap.utils.random(1.2, 2),
              ease: 'sine.in',
            },
            0.2,
          )
          .to('.cover-words, .cover-top', { autoAlpha: 0, y: -40, duration: 0.6, ease: 'power2.in' }, 0.8)
          .to('.scene', { scale: near, duration: 1.7, ease: 'power2.in' }, 0.9)
          .to('.leaves-left', { xPercent: -70, duration: 1.4, ease: 'power2.in' }, 0.9)
          .to('.leaves-right', { xPercent: 70, duration: 1.4, ease: 'power2.in' }, 0.9)
          .to(root.current, { opacity: 0, duration: 0.6, ease: 'none' }, 2.05)
          // The same photograph waits on the page below, so it is looked up globally.
          .fromTo(document.querySelectorAll('.hero-photo img'), { scale: 1.18 }, { scale: 1, duration: 1.3, ease: 'power2.out' }, 2);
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

  const enter = contextSafe(() => {
    const tl = timeline.current;
    if (!tl) return finish();
    tl.invalidate().eventCallback('onComplete', finish).play(0);
    // If the browser holds animation back, the invitation still opens.
    fallback.current = setTimeout(() => {
      timeline.current?.progress(1);
      finish();
    }, 4300);
  });

  // Going back outside closes the doors again.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) {
      timeline.current?.eventCallback('onComplete', null).pause(0);
      root.current?.style.setProperty('--pull', '0');
      root.current?.querySelector<HTMLElement>('.slide-commit__capsule')?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open]);

  // The doors give way a little while the handle is being drawn.
  const push = (progress: number) => root.current?.style.setProperty('--pull', progress.toFixed(3));

  return (
    <div ref={root} className="cover" hidden={open} inert={open}>
      <div className="scene">
        <Backdrop />
        <div className="ground" aria-hidden="true">
          <span className="path" />
        </div>
        <div className="gatehouse" aria-hidden="true">
          <div className="doorway">
            <img className="door-photo" src="/images/couple_1-640.webp" width={640} height={857} alt="" />
            <span className="door-light" />
            <span className="ajar ajar-left">
              <span className="door door-left" />
            </span>
            <span className="ajar ajar-right">
              <span className="door door-right" />
            </span>
          </div>
          <img className="gate-front" src="/scene/gate.webp" width={1080} height={1320} alt="" />
          <span className="gate-garland" />
          <span className="steps">
            <i />
            <i />
            <i />
          </span>
          <BrassLamp className="lamp-left" />
          <BrassLamp className="lamp-right" />
        </div>
        <img className="leaves leaves-left" src="/scene/leaves.webp" width={600} height={575} alt="" />
        <img className="leaves leaves-right" src="/scene/leaves.webp" width={600} height={575} alt="" />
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
      <div className="cover-pull">
        <SlideCommit
          key={open ? 'open' : 'closed'}
          label={ui[lang].openDoor}
          doneLabel=""
          errorLabel=""
          onConfirm={enter}
          onProgress={push}
          width={width}
          height={60}
          radius={30}
          holdMs={0}
          trackColor="#fff6dd"
          handleColor="#8f2f28"
          successColor="#8f2f28"
          icon={<DoorOpen size={24} color="#ffe08a" />}
        />
      </div>
    </div>
  );
}
