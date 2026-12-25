import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotion } from '../lib/useMotion';

const SVG = 'http://www.w3.org/2000/svg';
const GREEN = '#13251f';
const RED = '#c93d1c';
/** How far down the screen the tip of the thread is kept. */
const TIP = 0.7;

type Point = [x: number, y: number];

interface Piece {
  path: SVGPathElement;
  top: number;
  bottom: number;
  /** Points along the curve: height on the page, and the share of the length reached there. */
  samples: { x: number; y: number; at: number }[];
  drawn: number;
}

interface Strand {
  pieces: Piece[];
  bead: SVGCircleElement;
}

/** Position inside `main` from the layout alone, so running transforms do not disturb it. */
function box(el: HTMLElement, main: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let e: HTMLElement | null = el; e && e !== main; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { left: x, top: y, right: x + el.offsetWidth, bottom: y + el.offsetHeight, midX: x + el.offsetWidth / 2, midY: y + el.offsetHeight / 2 };
}

/** The groom's thread, the bride's thread, and the one they become. */
function route(main: HTMLElement) {
  const find = (selector: string) => {
    const el = main.querySelector<HTMLElement>(selector);
    return el && box(el, main);
  };
  const all = (selector: string) => [...main.querySelectorAll<HTMLElement>(selector)].map(el => box(el, main));
  const W = main.clientWidth;
  const invite = find('.invite');
  const [groom, bride] = all('.portrait');
  const [groomWords, brideWords] = all('.person');
  const heading = main.querySelector<HTMLElement>('.gallery > h2');
  const photos = find('.gallery-row');
  const date = find('.date');
  const items = all('.schedule li');
  const titles = all('.schedule li > div');
  const map = find('.venue-map');
  const place = find('.venue-words');
  if (!invite || !groom || !bride || !heading || !photos || !date || !items.length || !map || !place) return null;

  const words = find('.engagement-words');
  const prints = find('.prints');
  const title = box(heading, main);
  const range = document.createRange();
  range.selectNodeContents(heading);
  const titleEnd = range.getBoundingClientRect().right - main.getBoundingClientRect().left;
  const beside = Math.min(Math.max(W * 0.7, titleEnd + 34), W - 30);

  const a: Point[] = [];
  const b: Point[] = [];
  if (groom.top === bride.top) {
    const start = groom.top - (groom.top - invite.top) * 0.12;
    a.push([W * 0.25, start], [W * 0.25, groom.top + 30], [W * 0.4, groom.bottom - 20], [W * 0.45, groomWords.bottom - 50], [beside - 12, title.midY], [beside + 16, photos.top + 30], [W * 0.46, photos.bottom - 30]);
    b.push([W * 0.75, start], [W * 0.75, bride.top + 30], [W * 0.88, bride.bottom - 20], [W * 0.95, brideWords.bottom - 50], [beside + 16, title.midY], [beside - 12, photos.top + 30], [W * 0.5, photos.bottom - 30]);
  } else {
    const start = groom.top - 48;
    a.push([W * 0.36, start], [W * 0.36, groom.top + 20], [W * 0.6, groom.bottom - 20], [W - 10, groomWords.midY], [W * 0.56, bride.top + 20], [W * 0.72, bride.bottom - 20], [W - 20, brideWords.midY], [W - 34, title.midY], [W * 0.72, photos.top + 30], [W * 0.62, photos.bottom - 30]);
    b.push([W * 0.64, start], [W * 0.64, groom.top + 20], [W * 0.76, groom.bottom - 20], [W - 20, groomWords.midY], [W * 0.7, bride.top + 20], [W * 0.58, bride.bottom - 20], [W - 10, brideWords.midY], [W - 54, title.midY], [W * 0.6, photos.top + 30], [W * 0.74, photos.bottom - 30]);
  }

  // They meet behind the engagement pictures and go on as one.
  const meet: Point = prints ? [prints.midX, prints.midY] : [W * 0.5, photos.bottom + 20];
  if (words && prints) {
    const wide = words.top < prints.bottom && words.right <= prints.left + 60;
    if (wide) {
      a.push([W * 0.53, prints.top - 30]);
      b.push([W * 0.47, prints.top - 30]);
    } else {
      a.push([W - 14, words.midY]);
      b.push([W - 28, words.midY]);
    }
  }
  a.push(meet);
  b.push(meet);
  const intoDate: Point[] = [meet, [meet[0], date.top + 4]];

  // Out of the date, down past the times of the day, and on to the map.
  const line = titles[0].left - (W >= 900 ? 46 : 14);
  const last = items[items.length - 1];
  const day = find('.schedule > h2');
  const venue = find('.venue h2');
  const onward: Point[] = [];
  // Where the heading sits above the list, go round it on the free side.
  if (day && day.bottom <= items[0].top) onward.push([W * 0.82, date.bottom - 4], [W * 0.82, day.midY], [line, items[0].top + 12]);
  else onward.push([line, date.bottom - 4]);
  onward.push([line, last.bottom - 14]);
  if (map.left < 10 && venue) onward.push([W - 10, venue.top + 6], [W - 10, place.midY]);
  onward.push([map.midX, map.top + 6]);

  return { a, b, intoDate, onward, opensAt: meet[0], times: items.map(item => [line, item.top + (titles[0].top - items[0].top) + 16] as Point) };
}

function strand(svg: SVGSVGElement, points: Point[], colour: string): Strand {
  const pieces = points.slice(1).map(([x2, y2], i) => {
    const [x1, y1] = points[i];
    const mid = (y1 + y2) / 2;
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', `M${x1} ${y1}C${x1} ${mid} ${x2} ${mid} ${x2} ${y2}`);
    path.setAttribute('stroke', colour);
    path.setAttribute('pathLength', '1');
    path.setAttribute('stroke-dasharray', '1 2');
    path.setAttribute('stroke-dashoffset', '1');
    svg.append(path);
    let length = 0;
    const samples = Array.from({ length: 33 }, (_, n) => {
      const t = n / 32;
      const u = 1 - t;
      return { x: u * u * (1 + 2 * t) * x1 + t * t * (3 - 2 * t) * x2, y: u ** 3 * y1 + 3 * u * t * mid + t ** 3 * y2, at: 0 };
    });
    samples.forEach((s, n) => {
      if (n) length += Math.hypot(s.x - samples[n - 1].x, s.y - samples[n - 1].y);
      s.at = length;
    });
    samples.forEach(s => (s.at /= length || 1));
    return { path, top: y1, bottom: y2, samples, drawn: 0 };
  });
  const bead = document.createElementNS(SVG, 'circle');
  bead.setAttribute('r', '5.5');
  bead.setAttribute('fill', colour);
  bead.style.visibility = 'hidden';
  svg.append(bead);
  return { pieces, bead };
}

function draw({ pieces, bead }: Strand, y: number) {
  let tip: Point | null = null;
  for (const piece of pieces) {
    let share = y >= piece.bottom ? 1 : 0;
    if (y > piece.top && y < piece.bottom) {
      const { samples } = piece;
      const n = Math.max(1, samples.findIndex(s => s.y >= y));
      const from = samples[n - 1];
      const to = samples[n];
      const part = (y - from.y) / (to.y - from.y || 1);
      share = from.at + (to.at - from.at) * part;
      tip = [from.x + (to.x - from.x) * part, y];
    }
    if (share !== piece.drawn) {
      piece.drawn = share;
      piece.path.setAttribute('stroke-dashoffset', String(1 - share));
    }
  }
  bead.style.visibility = tip ? 'visible' : 'hidden';
  if (tip) bead.setAttribute('transform', `translate(${tip[0]} ${tip[1]})`);
}

/**
 * Two threads, the groom's and the bride's, run down the page as it is scrolled. They cross,
 * become one at the engagement, open out into the red of the date, and lead on to the map.
 */
export function Thread({ main, open, lang }: { main: RefObject<HTMLElement | null>; open: boolean; lang: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const follow = useRef<(() => void) | null>(null);
  const opened = useRef(open);

  useEffect(() => {
    opened.current = open;
    if (open) ScrollTrigger.refresh();
    follow.current?.();
  }, [open]);

  useMotion(
    main,
    () => {
      const page = main.current;
      const canvas = svg.current;
      if (!page || !canvas) return;
      let strands: Strand[] = [];
      let dots: { el: SVGCircleElement; item: Element; y: number }[] = [];
      const tip = { y: 0 };

      const render = () => {
        strands.forEach(s => draw(s, tip.y));
        dots.forEach(dot => {
          const reached = tip.y >= dot.y;
          dot.el.classList.toggle('is-reached', reached);
          dot.item.classList.toggle('is-waiting', !reached);
        });
      };
      const move = gsap.quickTo(tip, 'y', { duration: 0.7, ease: 'power3', onUpdate: render });
      const toScroll = () => move(opened.current ? window.scrollY + window.innerHeight * TIP : 0);

      const build = () => {
        canvas.replaceChildren();
        strands = [];
        dots = [];
        const way = route(page);
        if (!way) return;
        canvas.setAttribute('width', String(page.clientWidth));
        canvas.setAttribute('height', String(page.offsetHeight));
        page.style.setProperty('--opens-at', `${way.opensAt}px`);
        strands = [strand(canvas, way.a, GREEN), strand(canvas, way.b, RED), strand(canvas, way.intoDate, RED), strand(canvas, way.onward, RED)];
        const items = page.querySelectorAll('.schedule li');
        dots = way.times.map(([x, y], i) => {
          const el = document.createElementNS(SVG, 'circle');
          el.setAttribute('cx', String(x));
          el.setAttribute('cy', String(y));
          el.setAttribute('r', '8');
          canvas.append(el);
          return { el, item: items[i], y };
        });
        render();
      };

      build();
      toScroll();
      follow.current = toScroll;
      window.addEventListener('scroll', toScroll, { passive: true });

      // New words, fonts or screen sizes move everything: lay the threads again.
      let size = `${page.clientWidth}/${page.offsetHeight}`;
      let wait: ReturnType<typeof setTimeout> | undefined;
      const watcher = new ResizeObserver(() => {
        const now = `${page.clientWidth}/${page.offsetHeight}`;
        if (now === size) return;
        size = now;
        clearTimeout(wait);
        wait = setTimeout(() => {
          build();
          toScroll();
          ScrollTrigger.refresh();
        }, 120);
      });
      watcher.observe(page);

      return () => {
        clearTimeout(wait);
        watcher.disconnect();
        window.removeEventListener('scroll', toScroll);
        follow.current = null;
        dots.forEach(dot => dot.item.classList.remove('is-waiting'));
        canvas.replaceChildren();
      };
    },
    [lang],
  );

  return <svg ref={svg} className="thread" aria-hidden="true" fill="none" />;
}
