import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Pointer } from 'lucide-react';
import { LanguageSwitch } from './LanguageSwitch';
import { useFitText } from '../lib/useFitText';
import { showLands, type Joining, type TwoLands } from '../lib/twoLands';
import { throwPetals } from '../lib/petals';
import type { Language, WeddingData } from '../data/weddingContent';

gsap.registerPlugin(useGSAP);

interface Props {
  data: WeddingData;
  lang: Language;
  onLang: (lang: Language) => void;
  open: boolean;
  /** The two pictures have become one. */
  onBegin: () => void;
  onOpened: () => void;
}

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const light = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

const TWO: Joining = { melt: 0, glow: 0 };
const ONE: Joining = { melt: 1, glow: 0 };

/** First screen: Palakkad and Thrissur as two pictures, which join into one when their names are pressed. */
export function Welcome({ data, lang, onLang, open, onBegin, onOpened }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const names = useRef<HTMLSpanElement>(null);
  const lands = useRef<TwoLands | null>(null);
  const state = useRef<Joining>({ ...TWO });
  const hidden = useRef(open);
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
    showLands(cloth, window.innerWidth < 900, state.current)
      .then(made => {
        if (gone) return;
        lands.current = made;
        made.draw(state.current);
        made.play(!hidden.current && !still() && !light());
        root.current?.classList.add('is-hung');
        watcher = new ResizeObserver(() => made.resize());
        watcher.observe(cloth);
      })
      .catch(() => {}); // A plain sky stands in for the pictures.
    return () => {
      gone = true;
      watcher?.disconnect();
      lands.current?.destroy();
      lands.current = null;
    };
  }, []);

  const drawTo = (value: Partial<Joining>, seconds: number, ease = 'power2.inOut') =>
    gsap.to(state.current, { ...value, duration: seconds, ease, overwrite: false, onUpdate: () => lands.current?.draw(state.current) });

  const seal = () => root.current!.querySelectorAll('.seal, .welcome-top, .halves, .lands');
  const settle = (one: boolean) => {
    clearTimeout(fallback.current);
    timeline.current?.kill();
    timeline.current = null;
    Object.assign(state.current, one ? ONE : TWO);
    lands.current?.draw(state.current);
    if (!one) gsap.set(seal(), { clearProps: 'all' });
  };

  const finish = () => {
    settle(true);
    setOpening(false);
    onOpened();
  };

  const press = contextSafe(() => {
    if (opening) return;
    if (still()) return finish();
    setOpening(true);
    settle(false);
    const middle = root.current!.querySelector<HTMLElement>('.seal')!;
    throwPetals(middle, 26);
    const tl = gsap
      .timeline({ onComplete: finish })
      .to('.welcome-top', { opacity: 0, duration: 0.3 }, 0)
      .to(middle, { scale: 0.3, opacity: 0, duration: 0.35, ease: 'power2.in' }, 0)
      // They become one at once, and the same movement carries on into the invitation.
      .add(drawTo({ melt: 1 }, 0.95, 'power2.inOut'), 0.05)
      .add(drawTo({ glow: 0.85 }, 0.28, 'power2.in'), 0.08)
      .add(drawTo({ glow: 0 }, 0.8, 'power2.out'), 0.36)
      .fromTo('.lands', { scale: 1 }, { scale: 1.5, duration: 2, ease: 'power1.in' }, 0.1)
      .set('.halves', { opacity: 0 }, 0.5)
      .call(onBegin, [], 1.05)
      .to('.lands', { opacity: 0, duration: 0.95, ease: 'sine.inOut' }, 1.15);

    const couple = document.querySelector('.is-stage .spot > canvas');
    if (couple) tl.from(couple, { scale: 1.08, transformOrigin: '50% 100%', duration: 2.1, ease: 'power2.out', clearProps: 'transform' }, 1.05);
    const words = document.querySelectorAll('.bar, .invite-kicker, .invite h1, .invite-words');
    tl.from(words, { y: 40, opacity: 0, stagger: 0.12, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity' }, 1.55);
    timeline.current = tl;
    // If the browser holds animation back, the invitation still opens.
    fallback.current = setTimeout(() => {
      tl.progress(1);
      finish();
    }, 4200);
  });

  // Going back, the one picture becomes two again.
  const comeBack = contextSafe(() => {
    if (still()) return settle(false);
    settle(true);
    gsap.set(seal(), { clearProps: 'all' });
    timeline.current = gsap
      .timeline({ onComplete: () => settle(false) })
      .from('.lands', { opacity: 0, scale: 1.15, duration: 0.7, ease: 'power2.out' }, 0)
      .from('.halves', { opacity: 0, duration: 0.1 }, 0.7)
      .add(drawTo({ melt: 0 }, 0.8), 0.45)
      .from('.seal', { scale: 0.4, opacity: 0, duration: 0.55, ease: 'back.out(1.6)' }, 0.85);
    fallback.current = setTimeout(() => settle(false), 2600);
  });
  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    if (wasOpen.current && !open) {
      comeBack();
      root.current?.querySelector<HTMLElement>('.enter')?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
    hidden.current = open;
    lands.current?.play(!open && !still() && !light());
  }, [open, comeBack]);

  return (
    <div ref={root} className="welcome" hidden={open} inert={open}>
      <div className="halves" aria-hidden="true" />
      <canvas ref={canvas} className="lands" aria-hidden="true" />
      <div className="welcome-top">
        <LanguageSwitch lang={lang} onLang={onLang} />
      </div>
      <button type="button" className="enter seal" onClick={press}>
        <span ref={names} className="names">
          <span>{data.groom.name}</span> <i aria-hidden="true">&amp;</i> <span>{data.bride.name}</span>
        </span>
        <span className="seal-why">{data.buttons.toOpen}</span>
        <span className="seal-open">
          <Pointer aria-hidden="true" />
          {data.buttons.viewInvite}
        </span>
      </button>
    </div>
  );
}
