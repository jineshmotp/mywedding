import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ArrowDown } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { makePen, type Pen } from '../lib/pen';
import type { WeddingData } from '../data/weddingContent';
import { Fireworks } from './Fireworks';

gsap.registerPlugin(ScrollTrigger);

/**
 * Parts of the landscape that move by themselves, each laid exactly over its own place in the strip: x, y, width,
 * height. The landscape is there only on the stage, so with reduced motion none of them is loaded.
 */
interface Part {
  src: string;
  box: [number, number, number, number];
}
const DISTANT: Part[] = [
  { src: 'dam-moving', box: [860, 150, 300, 190] },
  { src: 'falls-moving', box: [1780, 60, 490, 285] },
];
const FIRE = { left: `${(3450 / 6000) * 100}%`, top: '-30%', width: `${(1280 / 6000) * 100}%`, height: '56%' };
const POORAM: Part[] = [{ src: 'pooram-moving', box: [3400, 380, 1380, 335] }];

/** What lies behind and before a drawing, in the pixels of the drawing. */
interface Place {
  behind?: Part;
  before?: Part;
  /** The stretch that has to be seen, from the left edge of the drawing: where it begins and how wide it is. */
  room?: [number, number];
  /** How much of the height of its slot the drawing takes, so that the place shows as well. */
  share?: number;
  /** The place ends in plain paper, which goes on below it under the words. */
  paper?: boolean;
}
/** Where a drawing sits or stands. */
interface Setting extends Place {
  size: [number, number];
  /** The setting fills the screen, so the landscape steps back. */
  indoors?: boolean;
  /** Degrees by which the drawing leans. */
  lean?: number;
  /** The middle of the hoop, in the pixels of the drawing. */
  ring?: number;
  phone?: Place;
  wide?: Place;
}
const TURF: Part = { src: 'turf', box: [-138, 1322, 1300, 260] };
const SETTINGS: Record<string, Setting> = {
  couple: { size: [1024, 1536], before: TURF },
  walk: { size: [1024, 1535], before: TURF },
  // He leans against the side of the board of Ottapalam station.
  jinesh: {
    size: [924, 1536],
    before: { src: 'bed', box: [-158, 1164, 1240, 420] },
    lean: -5,
    ring: 420,
    phone: { behind: { src: 'board-tall', box: [-1060, -200, 1520, 1800] }, room: [-1000, 1880], share: 0.92 },
    wide: { behind: { src: 'board', box: [-1700, -200, 2160, 1800] }, room: [-1640, 2500], share: 0.92 },
  },
  // On the old wall before the Vadakkunnathan.
  keerthi: {
    size: [1024, 1536],
    indoors: true,
    phone: { behind: { src: 'seat-tall', box: [-240, -900, 2000, 3500] }, room: [10, 1470], paper: true },
    wide: { behind: { src: 'seat', box: [-2400, -560, 4200, 2400] } },
  },
  // The two of them on the steps of the Varikkassery Mana.
  seated: {
    size: [1220, 1289],
    indoors: true,
    phone: { behind: { src: 'porch-tall', box: [-1190, -2900, 3600, 5940] }, room: [-725, 2670] },
    wide: { behind: { src: 'porch', box: [-2890, -2200, 7000, 4100] }, share: 0.425 },
  },
};
const settingOf = (scene: Scene, wide: unknown): Setting | undefined => {
  const setting = SETTINGS[scene.drawing?.split('/').pop() ?? ''];
  return setting && { ...setting, ...(wide ? setting.wide : setting.phone) };
};

/** What stands in the middle of the screen at each scene, on the near strip (6000 wide). */
const STOPS = [0, 1900, 3140, 3300, 3480, 3680, 4060, 4200, 4720];

function Moving({ src, box: [x, y, w, h], of, by }: Part & { of: number; by: number }) {
  return (
    <img
      src={`./images/${src}.webp`}
      alt=""
      loading="lazy"
      style={{ left: `${(x / of) * 100}%`, top: `${(y / by) * 100}%`, width: `${(w / of) * 100}%`, height: `${(h / by) * 100}%` }}
    />
  );
}

/** Time a scene rests, and time it takes to become the next one. */
const REST = 0.42;
const CHANGE = 1;
/** Screen heights scrolled for one unit of that time. */
const PACE = 0.72;
/** The gold line of hoop.webp lies this far from its middle, as a share of its width. */
const HOOP = 0.43;

interface Scene {
  /** The part of the page that belongs to this scene. */
  el: HTMLElement;
  /** Where the frame stands in this scene. */
  slot: HTMLElement;
  /** A picture's address, or a plain colour. */
  fill: string;
  /** The parts of a drawing, which the page then draws by itself, standing free in the landscape. */
  drawing?: string;
  pen?: Pen;
  arrive: Element[];
  leave: Element[];
  /** The sky of the scene; the day passes as the page is scrolled. */
  air: string;
  /** Where the river bank lies, as a share of the screen's height: on a phone, on a wide screen, on a small phone. */
  ground: [number, number, number?];
  /** Words stand at the top, so the flowers on that side are drawn up. */
  titled?: boolean;
  /** How far to the right its words begin on a wide screen, in hundredths of the width. */
  right?: number;
  /** Something real that takes over from the frame once it has arrived. */
  handOver?: HTMLElement;
  print?: boolean;
}

/** Laid out like the drawing itself: as large as fits, standing on the foot of its slot. */
const fit = ({ size: [w, h], room = [0, w] }: Setting, slot: { width: number; height: number }) => ({
  k: Math.min(slot.width / room[1], slot.height / h),
  middle: room[0] + room[1] / 2,
});

interface Circle {
  x: number;
  y: number;
  r: number;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const part = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const walk = gsap.parseEase('sine.inOut');
const melt = gsap.parseEase('sine.inOut');
const glide = gsap.parseEase('power2.inOut');

const isPicture = (fill: string) => fill.startsWith('./') || fill.startsWith('http');

const AIR = {
  dawn: 'url(./images/sky_dawn.webp) 50% 0 / cover',
  day: 'url(./images/sky_day.webp) 50% 0 / cover',
  gold: 'url(./images/sky_gold.webp) 50% 0 / cover',
  dusk: 'url(./images/sky_dusk.webp) 50% 0 / cover',
  /** The skies of the pictures of her wall and of the mana, carried on above them. */
  wall: 'linear-gradient(#5f8cc0, #7fa2cb 24svh, #b9c9da)',
  mana: 'linear-gradient(#5f86b3, #7595b9 21svh, #95a1b7)',
};

function listScenes(page: HTMLElement, data: WeddingData): Scene[] {
  const one = (selector: string, from: ParentNode = page) => from.querySelector<HTMLElement>(selector);
  const all = (selector: string, from: ParentNode = page) => [...from.querySelectorAll<HTMLElement>(selector)];
  const scenes: Scene[] = [];
  const add = (el: HTMLElement | null, slot: HTMLElement | null, whole: string, arrive: Element[], more: Partial<Scene> = {}) => {
    if (el && slot) scenes.push({ el, slot, fill: whole, arrive, leave: arrive, air: AIR.dusk, ground: [0.96, 0.86], ...more });
  };

  const { hero, groom, groomDrawing, bride, brideDrawing } = data.photos;

  add(one('.opening'), one('.invite-slot'), hero.url, all('.invite-kicker, .invite h1, .invite-words'), {
    drawing: hero.drawing,
    air: AIR.dawn,
    ground: [0.6, 0.86],
  });
  all('.people article').forEach((person, i) => {
    add(person, one('.portrait', person), i ? bride : groom, all('.person-role, .person h2, .person p:not(.person-role)', person), {
      drawing: i ? brideDrawing : groomDrawing,
      air: i ? AIR.wall : AIR.dawn,
      ground: [0.68, 0.86],
    });
  });
  // The pictures of the two stand without words; heading and captions are only read aloud.
  all('.album figure').forEach((figure, i) => {
    const { url, drawing } = data.photos.gallery[i];
    add(figure, figure, url, [], { drawing, air: drawing?.endsWith('/seated') ? AIR.mana : AIR.day, ground: [0.8, 0.86] });
  });
  if (data.photos.engagement.length) {
    add(one('.engagement'), one('.prints'), data.photos.engagement[0].url, all('.engagement-words > *'), {
      handOver: one('.prints') ?? undefined,
      print: true,
      air: AIR.gold,
      ground: [0.9, 0.86],
      titled: true,
    });
  }
  add(one('.date'), one('.day'), 'var(--day-cover)', all('.date-title, .date-more'), { air: AIR.gold, handOver: one('.day') ?? undefined, right: 46, ground: [0.96, 0.98, 1.62] });
  add(one('.schedule'), one('.schedule-line'), 'url(./images/lace.webp) 50% 0 / 100% auto repeat-y', all('.schedule h2, .schedule li'), { titled: true, right: 32, ground: [0.96, 0.98, 1.62] });
  add(one('.venue'), one('.venue-map'), '#e4d5dc', all('.venue h2, .venue-name, .venue address, .directions'), { handOver: one('.venue-map') ?? undefined, titled: true });
  add(one('.closing'), one('.closing-slot'), hero.url, all('.contacts h2, .contacts > p, .contacts li, .farewell'), {
    drawing: hero.drawing,
    ground: [0.47, 0.86, 0.34],
  });
  return scenes;
}

interface Props {
  main: RefObject<HTMLElement | null>;
  data: WeddingData;
  lang: string;
  open: boolean;
  /** The two pictures have become one: the first drawing may start. */
  begun: boolean;
  /** Told whether the page is a stage, and when the map is about to be needed. */
  onStaged: (staged: boolean) => void;
  onNearMap: () => void;
  children: ReactNode;
}

/**
 * The invitation as one unbroken walk. A gold hoop with flowers goes along: the visitor walks past the
 * couple and through the hoop behind them, and the next scene already stands inside it. Behind the ring
 * photographs the same hoop becomes the rim of the date, holds the lace of the day, opens the map and
 * comes back to stand behind the couple.
 *
 * With reduced motion, on very low screens, or when a scene would not fit, the same content is
 * an ordinary page that scrolls.
 */
export function Stage({ main, data, lang, open, begun, onStaged, onNearMap, children }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const air = useRef<HTMLDivElement>(null);
  const land = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const worlds = useRef<HTMLDivElement>(null);
  const hoops = useRef<HTMLDivElement>(null);
  const firstPen = useRef<Pen | null>(null);
  const started = useRef(begun);
  const tell = useRef({ onStaged, onNearMap });
  const [drawing, setDrawing] = useState(false);
  tell.current = { onStaged, onNearMap };

  // Wait until the browser is really drawing frames; until then the plain page stands.
  useEffect(() => {
    const id = requestAnimationFrame(() => setDrawing(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    started.current = begun;
    if (begun) firstPen.current?.to(1);
    else firstPen.current?.now(0);
  }, [begun]);

  useEffect(() => {
    if (open) ScrollTrigger.refresh();
  }, [open]);

  useLayoutEffect(() => {
    const page = main.current;
    const long = track.current;
    const box = stage.current;
    const holder = frame.current;
    const sky = air.current;
    const ground = land.current;
    const stand = worlds.current;
    const rings = hoops.current;
    if (!drawing || !page || !long || !box || !holder || !sky || !ground || !stand || !rings) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference) and (min-height: 480px)', () => {
      let context: gsap.Context | undefined;
      let scenes: Scene[] = [];
      let centres: number[] = [];
      let total = 1;
      let current = -1;
      let sizes = '';
      // The drawings outlive a new measuring, as when a phone's address bar folds away: nobody is drawn twice.
      const pens = new Map<string, Pen>();
      let progress = 0;

      const clear = () => {
        context?.revert();
        context = undefined;
        firstPen.current = null;
        holder.replaceChildren();
        stand.querySelectorAll('.world:not(.is-frame)').forEach(world => world.remove());
        stand.querySelectorAll('.is-frame, .is-frame > div').forEach(el => el.removeAttribute('style'));
        scenes.forEach(scene => scene.handOver?.removeAttribute('style'));
        ground.removeAttribute('style');
        sky.replaceChildren();
        holder.removeAttribute('style');
        long.style.height = '';
        scenes.forEach(scene => scene.el.classList.remove('is-on'));
        page.classList.remove('is-stage');
        current = -1;
      };

      const measure = () => {
        const base = box.getBoundingClientRect();
        return scenes.map(scene => {
          const { slot } = scene;
          const r = slot.getBoundingClientRect();
          const part = settingOf(scene, base.width >= 900 && base.width >= base.height)?.share ?? 1;
          const radius = getComputedStyle(slot).borderTopLeftRadius;
          return {
            x: r.left - base.left,
            y: r.top - base.top + r.height * (1 - part),
            width: r.width,
            height: r.height * part,
            borderRadius: radius.endsWith('%') ? (parseFloat(radius) / 100) * r.width : parseFloat(radius) || 0,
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
        // The parts of a drawing are fetched a little before its scene.
        scenes.slice(index, index + 2).forEach(scene => scene.pen?.load());
        if (index >= scenes.length - 2) tell.current.onNearMap();
      };

      // Fetch the map, and the drawings further on, while the page rests, so that it never holds up a change of scene.
      const onRest = () => {
        if (context) scenes.slice(current, current + 4).forEach(scene => scene.pen?.load());
        if (context && current >= scenes.length - 6) tell.current.onNearMap();
      };

      const build = () => {
        const keep = window.scrollY;
        const share = context ? progress : null;
        clear();
        scenes = listScenes(page, data);
        // Words may be on their way in while this is measured; count them where they will rest.
        page.classList.add('is-stage', 'is-measured');
        const fits = scenes.every(
          ({ el, slot }) => el.scrollHeight <= box.clientHeight + 2 && el.scrollWidth <= box.clientWidth + 2 && slot.offsetHeight >= 70,
        );
        page.classList.remove('is-measured');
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

        let render: (time: number) => void = () => {};
        let tl = gsap.timeline({ paused: true });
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
          const light = (colours: string) => {
            const el = document.createElement('div');
            el.style.background = colours;
            return el;
          };

          const place = (el: HTMLElement, slot: HTMLElement) => {
            el.style.objectFit = 'cover';
            el.style.objectPosition = getComputedStyle(slot).getPropertyValue('--focus') || '50% 20%';
            view.append(el);
            return el;
          };
          const layer = (scene: Scene) => {
            const { fill, slot } = scene;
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
            return place(el, slot);
          };
          const wide = box.clientWidth >= 900 && box.clientWidth >= box.clientHeight ? 1 : 0;
          const W = box.clientWidth;
          const H = box.clientHeight;
          // Drawn people stand on the bank: it follows them.
          const banks = scenes.map((scene, i) =>
            scene.drawing
              ? places[i].y + places[i].height + H * 0.012
              : ((!wide && H < 700 && scene.ground[2]) || scene.ground[wide]) * H,
          );

          // Every drawing has a world of its own; the frame has one for all the scenes it serves.
          const frameWorld = stand.querySelector<HTMLElement>('.is-frame')!;
          const bodies = scenes.map((scene, i) => {
            if (!scene.drawing) return frameWorld;
            const world = document.createElement('div');
            world.className = 'world';
            const body = document.createElement('div');
            const spot = document.createElement('div');
            spot.className = 'spot';
            Object.assign(spot.style, { left: `${places[i].x}px`, top: `${places[i].y}px`, width: `${places[i].width}px`, height: `${places[i].height}px` });
            const name = `${i} ${scene.fill}`;
            scene.pen = pens.get(name) ?? makePen(scene.drawing, `${scene.drawing}_drawn.webp`);
            pens.set(name, scene.pen);
            scene.pen.el.style.objectFit = 'contain';
            scene.pen.el.style.objectPosition = getComputedStyle(scene.slot).getPropertyValue('--focus') || '50% 100%';
            const setting = settingOf(scene, wide);
            if (setting) {
              const { k, middle } = fit(setting, places[i]);
              const [wide0, tall0] = setting.size;
              const put = (el: HTMLElement, [x, y, w, h]: Part['box']) =>
                Object.assign(el.style, { left: `${places[i].width / 2 + (x - middle) * k}px`, top: `${places[i].height + (y - tall0) * k}px`, width: `${w * k}px`, height: `${h * k}px` });
              const lay = ({ src, box: area }: Part) => {
                const img = new Image();
                img.src = `./images/${src}.webp`;
                img.alt = '';
                img.decode().catch(() => {}); // Ready before the drawing begins.
                put(img, area);
                return img;
              };
              put(scene.pen.el, [0, 0, wide0, tall0]);
              scene.pen.el.style.transformOrigin = '50% 100%';
              scene.pen.el.style.rotate = setting.lean ? `${setting.lean}deg` : '';
              const sides: HTMLElement[] = [];
              if (setting.behind) {
                const back = lay(setting.behind);
                // From afar its edges melt into the landscape; close by they lie outside the screen.
                if (setting.indoors) back.className = setting.paper ? 'spot-set is-open' : 'spot-set';
                if (setting.paper) {
                  const [x, y, w, h] = setting.behind.box;
                  const paper = document.createElement('div');
                  paper.className = 'spot-paper';
                  put(paper, [x, y + h - 2 / k, w, H / k]);
                  sides.push(paper);
                }
                sides.push(back);
              }
              else {
                const shadow = document.createElement('div');
                shadow.className = 'spot-shadow';
                Object.assign(shadow.style, { width: `${wide0 * k * 1.1}px`, height: `${tall0 * k * 0.07}px` });
                sides.push(shadow);
              }
              spot.append(...sides, scene.pen.el);
              if (setting.before) {
                const front = lay(setting.before);
                sides.push(front);
                spot.append(front);
              }
              scene.pen.follow(sides);
            } else spot.append(scene.pen.el);
            body.append(spot);
            world.append(body);
            stand.append(world);
            return world;
          });
          // One sky for scenes that share it.
          const skies: HTMLElement[] = [];
          scenes.forEach((scene, i) => {
            if (i && scene.air === scenes[i - 1].air) return void skies.push(skies[i - 1]);
            const next = light(scene.air);
            sky.append(next);
            skies.push(next);
          });

          /** Where the hoop stands in each scene. */
          const mapAt = scenes.findIndex(scene => scene.el.id === 'venue');
          const hoopOf = (scene: Scene, i: number): Circle => {
            const { x, y, width, height } = places[i];
            let middle = x + width / 2;
            const setting = settingOf(scene, wide);
            if (setting) {
              const { k, middle: centre } = fit(setting, places[i]);
              middle += ((setting.ring ?? setting.size[0] / 2) - centre) * k;
              const r = Math.min(W * (wide ? 0.27 : 0.45), setting.size[1] * k * 0.45);
              return { x: middle, y: y + height - H * 0.004 - r, r };
            }
            if (scene.drawing) {
              const [w0, h0] = [data.photos.gallery[i - 3]?.width ?? 2, data.photos.gallery[i - 3]?.height ?? 3];
              const tall = Math.min(height, (width * h0) / w0);
              const r = Math.min(W * (wide ? 0.27 : 0.45), tall * 0.45);
              return { x: middle, y: y + height - H * 0.004 - r, r };
            }
            if (scene.print) {
              const r = Math.min(W * (wide ? 0.27 : 0.455), height * 0.56);
              return { x: middle, y: y + height * 0.53, r };
            }
            if (width < 60) return { x: middle, y: y + 3, r: wide ? 24 : 16 };
            if (i === mapAt) {
              // So wide that it has left the screen.
              const cy = y + height / 2;
              return { x: middle, y: cy, r: Math.hypot(Math.max(middle, W - middle), Math.max(cy, H - cy)) * 1.12 };
            }
            return { x: middle, y: y + height / 2, r: (width / 2) * 1.035 };
          };
          const poses = scenes.map(hoopOf);
          const hoopA = rings.children[0] as HTMLElement;
          const hoopWidth = hoopA.offsetWidth;
          const putHoop = (el: HTMLElement, at: Circle | null, turn = 0) => {
            el.style.visibility = at ? 'visible' : 'hidden';
            if (!at) return;
            const s = at.r / (hoopWidth * HOOP);
            el.style.transform = `translate(${(at.x - hoopWidth / 2).toFixed(2)}px, ${(at.y - hoopWidth / 2).toFixed(2)}px) scale(${s.toFixed(4)}) rotate(${turn.toFixed(2)}deg)`;
          };
          /** Puts a scene's people at another distance: `size` times as large, their feet at x, y. */
          const putBody = (i: number, size: number, x: number, y: number) => {
            const feet = { x: places[i].x + places[i].width / 2, y: places[i].y + places[i].height };
            (bodies[i].firstElementChild as HTMLElement).style.transform =
              size === 1 ? 'none' : `translate(${(x - size * feet.x).toFixed(2)}px, ${(y - size * feet.y).toFixed(2)}px) scale(${size.toFixed(4)})`;
          };
          const map = mapAt >= 0 ? scenes[mapAt].handOver : undefined;
          const openMap = (strength: number) => {
            if (!map) return;
            map.style.opacity = strength.toFixed(3);
          };

          /** The whole stage at one moment of the walk. Everything follows from the time alone, so it runs back as well. */
          render = (time: number) => {
            const i = Math.min(scenes.length - 2, Math.max(0, Math.floor((time - REST) / (REST + CHANGE))));
            const t = part(time, REST + i * (REST + CHANGE), REST + i * (REST + CHANGE) + CHANGE);
            const next = i + 1;
            const from = poses[i];
            const to = poses[next];
            const through = Boolean(scenes[i].drawing);
            const back = i === mapAt;
            const e = through ? walk(t) : glide(part(t, 0.07, 0.93));
            const bank = mix(banks[i], banks[next], through ? e : glide(part(t, 0.05, 0.95)));
            ground.style.transform = `translateY(${bank.toFixed(1)}px)`;

            const seen = new Set<HTMLElement>();
            /** How strongly each world is seen; the others fully. */
            const strength = new Map<HTMLElement, number>();
            const show = (n: number) => {
              seen.add(bodies[n]);
              bodies[n].style.visibility = 'visible';
            };
            openMap(back && t < 1 ? 1 : next === mapAt && t === 1 ? 1 : 0);

            if (t === 0 || t === 1) {
              const n = t ? next : i;
              show(n);
              if (scenes[n].drawing || scenes[n].print) putBody(n, 1, 0, 0);
              bodies[n].style.clipPath = 'none';
              putHoop(hoopA, n === mapAt ? null : poses[n]);
            } else if (through) {
              // The eye goes on along the bank: these people drift away with it and melt, and the next ones form in their place.
              const far = H * 0.04;
              const horizon = bank - far;
              const drift = W * (wide ? 0.2 : 0.34);
              const inside = Boolean(settingOf(scenes[i], wide)?.indoors);
              const put = (n: number, size: number, x: number) => {
                const { x: left, y, width, height } = places[n];
                show(n);
                bodies[n].style.clipPath = 'none';
                putBody(n, size, left + width / 2 + x, horizon + (y + height - (banks[n] - far)) * size);
              };
              strength.set(bodies[i], 1 - melt(part(t, 0.12, inside ? 0.72 : 0.6)));
              strength.set(bodies[next], melt(part(t, inside ? 0.24 : 0.34, 0.88)));
              bodies[i].style.zIndex = '2';
              bodies[next].style.zIndex = '1';
              // A place that fills the screen comes nearer instead of sliding, so that no edge of it is seen.
              put(i, 1 + (inside ? 0.16 : 0.08) * e, inside ? 0 : -drift * e);
              put(next, 1 - (settingOf(scenes[next], wide)?.indoors ? -0.14 : 0.1) * (1 - e), settingOf(scenes[next], wide)?.indoors ? 0 : drift * (1 - e));
              putHoop(hoopA, { x: mix(from.x, to.x, e), y: mix(from.y, to.y, e), r: mix(from.r, to.r, e) }, 200 * e);
            } else if (next === mapAt) {
              // The lace is drawn up through the hoop, which rolls away and widens while the map forms.
              const roll = glide(part(t, 0.12, 0.52));
              const open = part(t, 0.42, 1);
              const at = { x: mix(from.x, to.x, roll), y: mix(from.y, to.y, roll), r: mix(from.r, wide ? 64 : 44, roll) };
              at.r *= Math.pow(to.r / (wide ? 64 : 44), open * open * (3 - 2 * open));
              show(i);
              putHoop(hoopA, at, 360 * roll);
              openMap(melt(part(t, 0.4, 0.92)));
            } else if (back) {
              // The map closes into the hoop; the couple come forward with it.
              const shut = glide(part(t, 0, 0.5));
              const come = walk(part(t, 0.34, 1));
              const size = mix(0.86, 1, come);
              const horizon = bank - H * 0.04;
              const y = horizon + (to.y - (banks[next] - H * 0.04)) * size;
              const at = { x: mix(from.x, to.x, shut), y: mix(from.y, y, shut), r: from.r * Math.pow((to.r * size) / from.r, shut) };
              putHoop(hoopA, at);
              openMap(1 - melt(part(t, 0.06, 0.62)));
              strength.set(bodies[next], melt(part(t, 0.34, 0.9)));
              show(next);
              bodies[next].style.clipPath = 'none';
              putBody(next, size, at.x, horizon + (places[next].y + places[next].height - (banks[next] - H * 0.04)) * size);
            } else {
              // The hoop rolls along with the frame and becomes its rim.
              show(i);
              putBody(i, 1, 0, 0);
              putHoop(hoopA, { x: mix(from.x, to.x, e), y: mix(from.y, to.y, e), r: mix(from.r, to.r, e) }, (to.x < from.x ? -360 : 360) * e);
            }
            bodies.forEach(world => {
              // Parts inside may have been made visible again on the way back, so the strength goes as well.
              world.style.opacity = !seen.has(world) ? '0' : (strength.get(world) ?? 1).toFixed(3);
              if (!seen.has(world)) world.style.visibility = 'hidden';
            });

            // The hoop goes along faintly, and is whole again where it stops; it leaves the screen for the map.
            const away = next === mapAt ? 1 - part(t, 0.4, 0.66) : back ? part(t, 0.3, 0.7) : 1 - 0.75 * Math.sin(Math.PI * t);
            hoopA.style.opacity = away.toFixed(3);

            // One hour of the day melts into the next.
            const now = t === 1 ? next : i;
            const other = skies[next] !== skies[i] && t > 0 && t < 1;
            skies.forEach(el => (el.style.visibility = 'hidden'));
            skies[now].style.visibility = 'visible';
            skies[now].style.opacity = '1';
            skies[now].style.clipPath = 'none';
            if (other) {
              skies[next].style.visibility = 'visible';
              skies[next].style.opacity = melt(part(t, 0.08, 0.92)).toFixed(3);
              skies[next].style.clipPath = 'none';
            }

            // The next drawing begins as soon as it can be seen.
            scenes.forEach(({ pen }, n) => {
              const wanted = n < i || (n === i && !(back && t > 0)) || (n === next && t > (back ? 0.36 : 0.02)) ? 1 : 0;
              pen?.to(n || started.current ? wanted : 0, n ? 0.85 : undefined);
            });
          };

          tl = gsap.timeline({
            defaults: { ease: 'none' },
            onUpdate: () => {
              progress = tl.totalProgress();
              show(tl.time());
              render(tl.time());
            },
            scrollTrigger: {
              trigger: long,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.55,
              snap: {
                inertia: false,
                snapTo: centres.map((c, i) => (i === 0 ? 0 : i === scenes.length - 1 ? 1 : c / total)),
                duration: { min: 0.3, max: 1.15 },
                delay: 0.1,
                ease: 'power2.inOut',
              },
            },
          });

          const framed = Math.max(0, scenes.findIndex(scene => !scene.drawing));
          gsap.set(holder, { ...places[framed], rotation: scenes[framed].print ? -2.5 : 0, autoAlpha: 1 });
          gsap.set(mat, { opacity: scenes[framed].print ? 1 : 0 });
          let shown = layer(scenes[framed]);
          const first = scenes[0].pen;
          if (first) {
            first.now(started.current ? 1 : 0);
            firstPen.current = first;
          }

          // One landscape passes behind the whole invitation, the hills more slowly than the river bank.
          // His scene stands in Palakkad, hers in Thrissur, and the pooram comes with the day itself.
          const far = ground.querySelector<HTMLElement>('.land-far')!;
          const near = ground.querySelector<HTMLElement>('.land-near')!;
          const reach = box.clientWidth - near.offsetWidth;
          const passed = STOPS.map(at => gsap.utils.clamp(0, 1, (box.clientWidth / 2 - (at / 6000) * near.offsetWidth) / reach));
          [far, near].forEach(strip => {
            const all = box.clientWidth - strip.offsetWidth;
            tl.set(strip, { x: 0 }, 0);
            let from = 0;
            [...passed, 1].forEach((part, i) => {
              const to = i < passed.length ? Math.min(total, i * (REST + CHANGE) + REST / 2) : total;
              if (to > from) tl.to(strip, { x: all * part, duration: to - from }, from);
              from = Math.max(from, to);
            });
          });

          tl.fromTo('.progress', { scaleX: 0 }, { scaleX: 1, duration: total }, 0);
          tl.to('.cue', { y: 40, opacity: 0, duration: 0.2 }, REST * 0.6);
          scenes.slice(1).forEach((scene, i) => {
            const before = scenes[i];
            const at = REST + i * (REST + CHANGE);
            if (wide && (scene.right ?? 0) !== (before.right ?? 0)) tl.to('.veil', { x: `${scene.right ?? 0}vw`, duration: 0.7, ease: 'power1.inOut' }, at + 0.1);
            if (!wide && scene.titled !== before.titled) tl.to('.garland.is-left', { yPercent: scene.titled ? -115 : 0, duration: 0.4 }, at + 0.1);

            // Words go up and away; the next ones rise into the same space.
            tl.to(before.leave, { y: -46, opacity: 0, duration: 0.34, stagger: { amount: 0.1 }, ease: 'power1.in' }, at);
            if (before.handOver && i !== mapAt) tl.to(before.handOver, { opacity: 0, duration: 0.08 }, at);

            const inside = Boolean(settingOf(scene, wide)?.indoors);
            if (inside !== Boolean(settingOf(before, wide)?.indoors)) tl.to(ground, { opacity: inside ? 0 : 1, duration: inside ? 0.12 : 0.04 }, at + (inside ? 0.88 : 0));
            // The pale light behind words is there only where the landscape shows and there are words.
            const lit = (s: Scene) => s.arrive.length > 0 && !settingOf(s, wide)?.indoors;
            if (lit(scene) !== lit(before)) tl.to('.veil', { opacity: lit(scene) ? 1 : 0, duration: 0.5 }, at + (lit(scene) ? 0 : 0.2));

            // Nothing runs by behind the two hand in hand, nor behind the grass at his feet.
            const calm = (s: Scene) => (s.drawing?.endsWith('/walk') ? 2 : s.drawing?.endsWith('/jinesh') ? 1 : 0);
            if (calm(scene) > 0 !== calm(before) > 0) tl.to('.line.is-mud', { autoAlpha: calm(scene) > 0 ? 0 : 1, duration: 0.3 }, at + 0.1);
            if (calm(scene) > 1 !== calm(before) > 1) tl.to('.line:not(.is-mud)', { autoAlpha: calm(scene) > 1 ? 0 : 1, duration: 0.3 }, at + 0.1);

            tl.to(shade, { opacity: shadeOf(scene.slot), duration: 0.5 }, at + (shadeOf(scene.slot) ? 0.4 : 0));

            // From the prints on, the frame itself travels to its new place and turns into the next thing.
            const to = places[i + 1];
            if (i + 1 === mapAt) {
              tl.to(holder, { height: 0, duration: 0.3, ease: 'power1.in' }, at).to(holder, { autoAlpha: 0, duration: 0.02 }, at + 0.29);
            } else if (!before.drawing && !scene.drawing) {
              // It drifts away and melts like the people do, and forms again in its new place as the next thing.
              const from = places[i];
              const drift = W * (wide ? 0.12 : 0.24);
              const turned = at + 0.48;
              tl.to(holder, { x: from.x - drift, opacity: 0, duration: 0.4, ease: 'sine.inOut' }, at + 0.08);
              tl.set(holder, { ...to, x: to.x + drift, rotation: scene.print ? -2.5 : 0 }, turned);
              tl.set(mat, { opacity: scene.print ? 1 : 0 }, turned);
              const added = layer(scene);
              gsap.set(added, { autoAlpha: 0 });
              tl.set(added, { autoAlpha: 1 }, turned).set(shown, { visibility: 'hidden' }, turned);
              tl.to(holder, { x: to.x, opacity: 1, duration: 0.44, ease: 'sine.inOut' }, turned + 0.01);
              shown = added;
            }

            tl.fromTo(scene.arrive, { y: 58, opacity: 0 }, { y: 0, opacity: 1, duration: 0.36, stagger: { amount: 0.14 }, ease: 'power2.out' }, at + 0.5);
            if (scene.handOver && i + 1 !== mapAt) tl.fromTo(scene.handOver, { opacity: 0 }, { opacity: 1, duration: 0.1 }, at + 0.94);
          });
          tl.to({}, { duration: REST }, total - REST);
          render(0);
        }, page);

        if (started.current) onRest();
        else scenes[0].pen?.load();
        tell.current.onStaged(true);
        window.scrollTo({ top: share === null ? keep : share * (long.offsetHeight - window.innerHeight), behavior: 'instant' });
        ScrollTrigger.refresh();
        // Take up the same moment again at once, without passing through the scenes before it.
        tl.totalProgress(gsap.utils.clamp(0, 1, window.scrollY / Math.max(1, long.offsetHeight - window.innerHeight)), true);
        progress = tl.totalProgress();
        show(tl.time());
        render(tl.time());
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
        pens.forEach(pen => pen.drop());
        tell.current.onStaged(false);
      };
    });
    return () => mm.revert();
  }, [drawing, lang, data, main]);

  return (
    <div ref={track} className="track">
      <div ref={stage} className="stage">
        <div ref={air} className="air" aria-hidden="true" />
        <div ref={land} className="land" aria-hidden="true">
          <div className="strip land-far">
            <img src="./images/far.webp" width={3000} height={500} alt="" />
            {DISTANT.map(part => <Moving key={part.src} of={3000} by={500} {...part} />)}
          </div>
          <div className="strip land-near">
            <Fireworks className="fire" style={FIRE} />
            <img src="./images/near.webp" width={6000} height={1000} alt="" />
            {POORAM.map(part => <Moving key={part.src} of={6000} by={1000} {...part} />)}
            <div className="line">
              <img className="train" src="./images/train.webp" width={1330} height={150} alt="" loading="lazy" />
            </div>
            <div className="line is-mud">
              <img className="runners" src="./images/race-moving.webp" width={520} height={270} alt="" loading="lazy" />
            </div>
          </div>
        </div>
        <div className="veil" aria-hidden="true" />
        <img className="garland is-left" src="./images/garland.webp" width={620} height={900} alt="" />
        <img className="garland is-right" src="./images/garland.webp" width={620} height={900} alt="" />
        <div ref={hoops} className="hoops" aria-hidden="true">
          <img src="./images/hoop.webp" width={1000} height={1000} alt="" />
        </div>
        <div ref={worlds} className="worlds" aria-hidden="true">
          <div className="world is-frame">
            <div>
              <div ref={frame} className="frame" />
            </div>
          </div>
        </div>
        {children}
        <span className="progress" aria-hidden="true" />
        <span className="cue" aria-hidden="true">
          <ArrowDown size={22} />
        </span>
      </div>
    </div>
  );
}
