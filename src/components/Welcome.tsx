import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { LanguageSwitch } from './LanguageSwitch';
import { useFitText } from '../lib/useFitText';
import { hangCurtain, type Curtain } from '../lib/curtain';
import { throwPetals } from '../lib/petals';
import type { Language, WeddingData } from '../data/weddingContent';

gsap.registerPlugin(useGSAP);

interface Props {
  data: WeddingData;
  lang: Language;
  onLang: (lang: Language) => void;
  open: boolean;
  /** The curtain begins to part. */
  onBegin: () => void;
  onOpened: () => void;
}

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** First screen: a curtain of the couple's own clothes, with their names on the seal that holds it closed. */
export function Welcome({ data, lang, onLang, open, onBegin, onOpened }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const names = useRef<HTMLSpanElement>(null);
  const curtain = useRef<Curtain | null>(null);
  const state = useRef({ open: 0 });
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const fallback = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [opening, setOpening] = useState(false);
  useFitText(names, data.groom.name + data.bride.name);

  const { contextSafe } = useGSAP({ scope: root });
  useEffect(() => () => clearTimeout(fallback.current), []);

  useEffect(() => {
    const cloth = canvas.current;
    if (!cloth) return;
    let gone = false;
    let watcher: ResizeObserver | undefined;
    hangCurtain(cloth, window.innerWidth < 900)
      .then(made => {
        if (gone) return;
        curtain.current = made;
        root.current?.classList.add('is-hung');
        watcher = new ResizeObserver(() => made.resize());
        watcher.observe(cloth);
      })
      .catch(() => {}); // Plain coloured halves stand in for the cloth.
    return () => {
      gone = true;
      watcher?.disconnect();
    };
  }, []);

  const drawTo = (value: number, seconds: number) =>
    gsap.to(state.current, { open: value, duration: seconds, ease: 'power2.inOut', onUpdate: () => curtain.current?.draw(state.current.open) });

  const seal = () => root.current!.querySelectorAll('.seal, .welcome-top, .halves');
  const settle = (value: number) => {
    clearTimeout(fallback.current);
    timeline.current?.kill();
    timeline.current = null;
    state.current.open = value;
    curtain.current?.draw(value);
    if (!value) gsap.set(seal(), { clearProps: 'all' });
  };

  const finish = () => {
    settle(1);
    setOpening(false);
    onOpened();
  };

  const press = contextSafe(() => {
    if (opening) return;
    if (still()) return finish();
    setOpening(true);
    settle(0);
    const middle = root.current!.querySelector<HTMLElement>('.seal')!;
    throwPetals(middle, 26);
    const tl = gsap
      .timeline({ onComplete: finish })
      .to(middle, { scale: 1.12, opacity: 0, duration: 0.45, ease: 'power2.in' }, 0)
      .to('.welcome-top', { opacity: 0, duration: 0.3 }, 0)
      .to('.halves', { opacity: 0, duration: 0.9 }, 0.3)
      .add(drawTo(1, 2), 0.2)
      .call(onBegin, [], 0.75);

    const couple = document.querySelector('.is-stage .spot > canvas');
    if (couple) tl.from(couple, { scale: 1.08, transformOrigin: '50% 100%', duration: 2.1, ease: 'power2.out', clearProps: 'transform' }, 0.35);
    const words = document.querySelectorAll('.bar, .invite-kicker, .invite h1, .invite-words');
    tl.from(words, { y: 40, opacity: 0, stagger: 0.12, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity' }, 1.05);
    timeline.current = tl;
    // If the browser holds animation back, the invitation still opens.
    fallback.current = setTimeout(() => {
      tl.progress(1);
      finish();
    }, 3600);
  });

  // Going back, the curtain closes again.
  const comeBack = contextSafe(() => {
    if (still()) return settle(0);
    settle(1);
    gsap.set(seal(), { clearProps: 'all' });
    timeline.current = gsap
      .timeline({ onComplete: () => settle(0) })
      .from('.halves', { opacity: 0, duration: 0.5 }, 0.8)
      .add(drawTo(0, 1.3), 0)
      .from('.seal', { scale: 0.7, opacity: 0, duration: 0.5, ease: 'back.out(1.6)' }, 1.05);
    fallback.current = setTimeout(() => settle(0), 2600);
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
      <div className="halves" aria-hidden="true" />
      <canvas ref={canvas} className="curtain" aria-hidden="true" />
      <div className="welcome-top">
        <LanguageSwitch lang={lang} onLang={onLang} />
      </div>
      <button type="button" className="enter seal" onClick={press}>
        <span ref={names} className="names">
          <span>{data.groom.name}</span> <i aria-hidden="true">&amp;</i> <span>{data.bride.name}</span>
        </span>
        <span className="seal-open">{data.buttons.viewInvite}</span>
      </button>
    </div>
  );
}
