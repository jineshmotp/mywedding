import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ArrowDown } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { WeddingData } from '../data/weddingContent';

gsap.registerPlugin(ScrollTrigger);

/** Time a scene rests, and time it takes to become the next one. */
const REST = 0.42;
const CHANGE = 1;
/** Screen heights scrolled for one unit of that time. */
const PACE = 0.62;

interface Scene {
  /** The part of the page that belongs to this scene. */
  el: HTMLElement;
  /** Where the frame stands in this scene. */
  slot: HTMLElement;
  /** A picture's address, or a plain colour. */
  fill: string;
  /** The picture has no background of its own: it stands free in the page's. */
  cut: boolean;
  arrive: Element[];
  leave: Element[];
  /** The picture whose colours fill the screen behind the scene. */
  air: string;
  /** Something real that takes over from the frame once it has arrived. */
  handOver?: HTMLElement;
  print?: boolean;
}

const isPicture = (fill: string) => fill.startsWith('./') || fill.startsWith('http');

function listScenes(page: HTMLElement, data: WeddingData): Scene[] {
  const one = (selector: string, from: ParentNode = page) => from.querySelector<HTMLElement>(selector);
  const all = (selector: string, from: ParentNode = page) => [...from.querySelectorAll<HTMLElement>(selector)];
  const scenes: Scene[] = [];
  const add = (el: HTMLElement | null, slot: HTMLElement | null, whole: string, arrive: Element[], more: Partial<Scene> = {}) => {
    const cut = more.fill !== undefined;
    const air = isPicture(whole) ? whole : (scenes[scenes.length - 1]?.air ?? data.photos.hero.url);
    if (el && slot) scenes.push({ el, slot, arrive, leave: arrive, air, ...more, cut, fill: more.fill ?? whole });
  };

  const { hero, groom, groomCut, bride, brideCut } = data.photos;

  add(one('.opening'), one('.invite-slot'), hero.url, all('.invite h1, .invite-words'), { fill: hero.cut });
  all('.people article').forEach((person, i) => {
    add(person, one('.portrait', person), i ? bride : groom, all('.person-role, .person h2, .person p:not(.person-role)', person), {
      fill: i ? brideCut : groomCut,
    });
  });
  const title = all('.album h2');
  const figures = all('.album figure');
  figures.forEach((figure, i) => {
    const caption = all('figcaption', figure);
    add(figure, figure, data.photos.gallery[i].url, i ? caption : [...title, ...caption], {
      fill: data.photos.gallery[i].cut,
      leave: i === figures.length - 1 ? [...title, ...caption] : caption,
    });
  });
  if (data.photos.engagement.length) {
    add(one('.engagement'), one('.prints'), data.photos.engagement[0].url, all('.engagement-words > *'), {
      handOver: one('.prints') ?? undefined,
      print: true,
    });
  }
  add(one('.date'), one('.day'), '#ffb94a', all('.day span, .month, .date-time, .date .status, .calendar'));
  add(one('.schedule'), one('.schedule-line'), '#ffb94a', all('.schedule h2, .schedule li'));
  add(one('.venue'), one('.venue-map'), '#3a1c36', all('.venue h2, .venue-name, .venue address, .directions'), { handOver: one('.venue-map') ?? undefined });
  add(one('.closing'), one('.closing-slot'), hero.url, all('.contacts h2, .contacts > p, .contacts li, .farewell'), { fill: hero.cut });
  return scenes;
}

/** A soft, out-of-focus copy of a picture. Drawn once, so that the page only ever fades it. */
function blurred(url: string) {
  const canvas = document.createElement('canvas');
  const picture = new Image();
  picture.onload = () => {
    const ratio = picture.naturalHeight / picture.naturalWidth;
    const small = document.createElement('canvas');
    small.width = 14;
    small.height = Math.max(1, Math.round(14 * ratio));
    small.getContext('2d')?.drawImage(picture, 0, 0, small.width, small.height);
    canvas.width = 160;
    canvas.height = Math.round(160 * ratio);
    const context = canvas.getContext('2d');
    if (!context) return;
    context.imageSmoothingQuality = 'high';
    context.drawImage(small, 0, 0, canvas.width, canvas.height);
  };
  picture.src = url;
  return canvas;
}

interface Props {
  main: RefObject<HTMLElement | null>;
  data: WeddingData;
  lang: string;
  open: boolean;
  /** Told whether the page is a stage, and when the map is about to be needed. */
  onStaged: (staged: boolean) => void;
  onNearMap: () => void;
  children: ReactNode;
}

/**
 * The invitation as one continuous scene. The page stands still while it is scrolled, and a single
 * frame carries the whole story: each picture softens into the next, the frame grows, shrinks and moves
 * to its new place, turns into the date, the day, the map and the last page.
 *
 * With reduced motion, on very low screens, or when a scene would not fit, the same content is
 * an ordinary page that scrolls.
 */
export function Stage({ main, data, lang, open, onStaged, onNearMap, children }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const air = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const tell = useRef({ onStaged, onNearMap });
  const [drawing, setDrawing] = useState(false);
  tell.current = { onStaged, onNearMap };

  // Wait until the browser is really drawing frames; until then the plain page stands.
  useEffect(() => {
    const id = requestAnimationFrame(() => setDrawing(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (open) ScrollTrigger.refresh();
  }, [open]);

  useLayoutEffect(() => {
    const page = main.current;
    const long = track.current;
    const box = stage.current;
    const holder = frame.current;
    const sky = air.current;
    if (!drawing || !page || !long || !box || !holder || !sky) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference) and (min-height: 480px)', () => {
      let context: gsap.Context | undefined;
      let scenes: Scene[] = [];
      let centres: number[] = [];
      let total = 1;
      let current = -1;
      let sizes = '';

      const clear = () => {
        context?.revert();
        context = undefined;
        holder.replaceChildren();
        sky.replaceChildren();
        holder.removeAttribute('style');
        long.style.height = '';
        scenes.forEach(scene => scene.el.classList.remove('is-on'));
        page.classList.remove('is-stage');
        current = -1;
      };

      const measure = () => {
        const base = box.getBoundingClientRect();
        return scenes.map(({ slot }) => {
          const r = slot.getBoundingClientRect();
          return {
            x: r.left - base.left,
            y: r.top - base.top,
            width: r.width,
            height: r.height,
            borderRadius: parseFloat(getComputedStyle(slot).borderTopLeftRadius) || 0,
          };
        });
      };
      const sizeKey = () => [box.clientWidth, box.clientHeight, ...scenes.map(s => `${s.slot.offsetWidth}x${s.slot.offsetHeight}`)].join();

      const show = (time: number) => {
        let index = 0;
        while (index < centres.length - 1 && time > centres[index] + REST / 2 + CHANGE * 0.55) index++;
        if (index === current) return;
        current = index;
        scenes.forEach((scene, i) => scene.el.classList.toggle('is-on', i === index));
        if (index >= scenes.length - 2) tell.current.onNearMap();
      };

      // Fetch the map while the page rests, so that it never holds up a change of scene.
      const onRest = () => {
        if (context && current >= scenes.length - 6) tell.current.onNearMap();
      };

      const build = () => {
        const keep = window.scrollY;
        clear();
        scenes = listScenes(page, data);
        page.classList.add('is-stage');
        const fits = scenes.every(
          ({ el, slot }) => el.scrollHeight <= box.clientHeight + 2 && el.scrollWidth <= box.clientWidth + 2 && slot.offsetHeight >= 70,
        );
        if (!fits) {
          clear();
          tell.current.onStaged(false);
          return;
        }
        const places = measure();
        sizes = sizeKey();
        total = scenes.length * REST + (scenes.length - 1) * CHANGE;
        centres = scenes.map((_, i) => i * (REST + CHANGE) + REST / 2);
        long.style.height = `calc(100dvh + ${(total * PACE * 100).toFixed(1)}svh)`;

        context = gsap.context(() => {
          const mat = document.createElement('div');
          mat.className = 'frame-mat';
          const view = document.createElement('div');
          view.className = 'frame-view';
          const shade = document.createElement('div');
          shade.className = 'frame-shade';
          view.append(shade);
          holder.append(mat, view);
          const shadeOf = (slot: HTMLElement) => Number(getComputedStyle(slot).getPropertyValue('--shade')) || 0;
          gsap.set(shade, { opacity: shadeOf(scenes[0].slot) });
          let glow = blurred(scenes[0].air);
          sky.append(glow);

          // A cut-out is always shown whole; a full photograph fills its frame.
          const place = (el: HTMLElement, slot: HTMLElement, cut: boolean) => {
            el.style.objectFit = cut ? 'contain' : 'cover';
            el.style.objectPosition = getComputedStyle(slot).getPropertyValue('--focus') || '50% 20%';
            view.append(el);
            return el;
          };
          const layer = ({ fill, slot, cut }: Scene) => {
            let el: HTMLElement;
            if (isPicture(fill)) {
              const img = new Image();
              img.src = fill;
              img.alt = '';
              el = img;
            } else {
              el = document.createElement('div');
              el.style.background = fill;
            }
            return place(el, slot, cut);
          };
          const soft = ({ fill, slot, cut }: Scene) => place(blurred(fill), slot, cut);

          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            onUpdate: () => show(tl.time()),
            scrollTrigger: {
              trigger: long,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.55,
              snap: {
                inertia: false,
                snapTo: centres.map((c, i) => (i === 0 ? 0 : i === scenes.length - 1 ? 1 : c / total)),
                duration: { min: 0.25, max: 0.8 },
                delay: 0.1,
                ease: 'power2.inOut',
              },
            },
          });

          gsap.set(holder, { ...places[0], autoAlpha: 1 });
          let shown = layer(scenes[0]);
          const covered: HTMLElement[] = [];

          tl.fromTo('.progress', { scaleX: 0 }, { scaleX: 1, duration: total }, 0);
          tl.to('.cue', { y: 40, opacity: 0, duration: 0.2 }, REST * 0.6);
          scenes.slice(1).forEach((scene, i) => {
            const before = scenes[i];
            const at = REST + i * (REST + CHANGE);
            const same = scene.fill === before.fill;

            // Words go up and away; the next ones rise into the same space.
            tl.to(before.leave, { y: -46, opacity: 0, duration: 0.34, stagger: { amount: 0.1 }, ease: 'power1.in' }, at);
            if (before.handOver) tl.to(before.handOver, { opacity: 0, duration: 0.08 }, at);

            // The light around it changes with it.
            if (scene.air !== before.air) {
              const next = blurred(scene.air);
              sky.append(next);
              tl.fromTo(next, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, at + 0.1).set(glow, { visibility: 'hidden' }, at + CHANGE);
              glow = next;
            }
            tl.to(shade, { opacity: shadeOf(scene.slot), duration: 0.5 }, at + (shadeOf(scene.slot) ? 0.4 : 0));

            // The frame itself travels to its new place. If it is already there, it takes a breath.
            const from = places[i];
            const to = places[i + 1];
            if (Math.abs(from.x - to.x) + Math.abs(from.y - to.y) + Math.abs(from.width - to.width) < 4) {
              tl.to(holder, { scale: 0.88, borderRadius: 44, duration: 0.42, ease: 'power2.inOut' }, at + 0.07).to(
                holder,
                { scale: 1, borderRadius: to.borderRadius, duration: 0.44, ease: 'power2.inOut' },
                at + 0.49,
              );
            } else {
              tl.to(holder, { ...to, rotation: scene.print ? -2.5 : 0, duration: to.width < 20 ? 0.5 : 0.86, ease: 'power2.inOut' }, at + 0.07);
            }
            if (scene.print || before.print) tl.to(mat, { opacity: scene.print ? 1 : 0, duration: 0.3 }, at + (scene.print ? 0.4 : 0.1));

            // What it holds loses focus, and comes back as something else.
            if (!same) {
              const added: HTMLElement[] = [];
              if (isPicture(before.fill)) added.push(soft(before));
              if (isPicture(scene.fill)) added.push(soft(scene));
              const clearLayer = layer(scene);
              added.push(clearLayer);
              gsap.set(added, { autoAlpha: 0 });
              const last = added.length - 1;
              added.forEach((el, n) => {
                const start = at + 0.08 + n * (last > 1 ? 0.25 : 0.24);
                const duration = last > 1 ? 0.27 : 0.34;
                tl.to(el, { autoAlpha: 1, duration }, start);
                // A cut-out covers nothing, so what was there before has to go by itself.
                if (before.cut || scene.cut) tl.to(n ? added[n - 1] : shown, { autoAlpha: 0, duration }, start + 0.05);
              });
              // Nothing underneath needs painting once it is covered.
              covered.push(shown, ...added.slice(0, -1));
              tl.set(covered.splice(0), { visibility: 'hidden' }, at + CHANGE);
              shown = clearLayer;
            }

            tl.fromTo(scene.arrive, { y: 58, opacity: 0 }, { y: 0, opacity: 1, duration: 0.36, stagger: { amount: 0.14 }, ease: 'power2.out' }, at + 0.48);
            if (scene.handOver) tl.fromTo(scene.handOver, { opacity: 0 }, { opacity: 1, duration: 0.1 }, at + 0.94);
          });
          tl.to({}, { duration: REST }, total - REST);
        }, page);

        tell.current.onStaged(true);
        show(0);
        window.scrollTo({ top: keep, behavior: 'instant' });
        ScrollTrigger.refresh();
      };

      const go = (index: number, behavior: ScrollBehavior) => {
        const end = long.offsetHeight - window.innerHeight;
        const share = index === 0 ? 0 : index === scenes.length - 1 ? 1 : centres[index] / total;
        window.scrollTo({ top: share * end, behavior });
      };
      const sceneOf = (el: EventTarget | null) => scenes.findIndex(scene => el instanceof Node && scene.el.contains(el));

      // The venue link, and moving through the page with the Tab key, both turn to the right scene.
      const onClick = (event: MouseEvent) => {
        const link = (event.target as Element).closest?.('a[href="#venue"]');
        if (!link || !context) return;
        event.preventDefault();
        go(
          scenes.findIndex(scene => scene.el.id === 'venue'),
          'smooth',
        );
      };
      // Coming back to the browser gives focus to the same element again; that must not turn the page.
      let focused: EventTarget | null = document.activeElement;
      const onFocus = (event: FocusEvent) => {
        if (event.target === focused) return;
        focused = event.target;
        const index = sceneOf(event.target);
        if (context && index >= 0 && index !== current) go(index, 'instant');
      };

      build();
      ScrollTrigger.addEventListener('scrollEnd', onRest);
      page.addEventListener('click', onClick);
      page.addEventListener('focusin', onFocus);

      let wait: ReturnType<typeof setTimeout> | undefined;
      let width = box.clientWidth;
      let height = window.innerHeight;
      const again = () => {
        clearTimeout(wait);
        wait = setTimeout(() => {
          // A phone's address bar folds away during a scroll; settle that once the scroll has ended.
          if (ScrollTrigger.isScrolling()) return again();
          if (context ? sizeKey() !== sizes : width !== box.clientWidth || height !== window.innerHeight) build();
          width = box.clientWidth;
          height = window.innerHeight;
        }, 140);
      };
      // The first look may have been taken with a stand-in font, which is wider and taller.
      const onFonts = () => {
        sizes = '';
        width = 0;
        again();
      };
      document.fonts.addEventListener('loadingdone', onFonts);
      const watcher = new ResizeObserver(again);
      watcher.observe(box);
      listScenes(page, data).forEach(scene => watcher.observe(scene.slot));
      window.addEventListener('resize', again);

      return () => {
        document.fonts.removeEventListener('loadingdone', onFonts);
        clearTimeout(wait);
        watcher.disconnect();
        window.removeEventListener('resize', again);
        ScrollTrigger.removeEventListener('scrollEnd', onRest);
        page.removeEventListener('click', onClick);
        page.removeEventListener('focusin', onFocus);
        clear();
        tell.current.onStaged(false);
      };
    });
    return () => mm.revert();
  }, [drawing, lang, data, main]);

  return (
    <div ref={track} className="track">
      <div ref={stage} className="stage">
        <div ref={air} className="air" aria-hidden="true" />
        <div ref={frame} className="frame" aria-hidden="true" />
        {children}
        <span className="progress" aria-hidden="true" />
        <span className="cue" aria-hidden="true">
          <ArrowDown size={22} />
        </span>
      </div>
    </div>
  );
}
