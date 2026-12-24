import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Point = [number, number];

/**
 * Turns the marked places on the page into the points the thread passes through.
 * The marks sit in margins and gaps, so the thread never runs across words.
 */
function collect(root: HTMLElement): Point[] {
  const base = root.getBoundingClientRect();
  const box = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
  };
  const coilEl = root.querySelector<HTMLElement>('[data-thread="coil"]');
  const points: Point[] = [];
  root.querySelectorAll<HTMLElement>('[data-thread]').forEach(el => {
    if (getComputedStyle(el).display === 'none') return;
    const { x, y, w, h } = box(el);
    const cx = x + w / 2;
    const cy = y + h / 2;
    switch (el.dataset.thread) {
      case 'between': {
        // Under the first name, one small twist, and out above the second.
        const r = h * 0.3;
        const at = x + w * 0.2;
        const margin = root.querySelector<HTMLElement>('.gutter-hero');
        const edge = margin ? box(margin).x : base.width;
        points.push([-10, cy + 4], [x, cy + 2], [at - r, cy + r], [at + r, cy], [at, cy - r], [at - r, cy], [at + r, cy + r], [x + w * 0.6, cy], [x + w * 0.9, cy - 2], [Math.min(x + w + 14, edge), cy + h * 0.45], [Math.min(x + w + 30, edge), cy + h * 1.5]);
        break;
      }
      case 'down': {
        const steps = Math.max(1, Math.round(h / 70));
        for (let i = 0; i <= steps; i++) points.push([cx + (i % 2 ? 4 : -3), y + (h * i) / steps]);
        break;
      }
      case 'rib':
        // Along the midrib: right to left when it lies flat, top to bottom when it stands.
        for (let i = 0; i <= 5; i++) {
          const sway = i % 2 ? 3 : -3;
          points.push(w > h ? [x + w - (w * i) / 5, cy + sway] : [cx + sway, y + (h * i) / 5]);
        }
        break;
      case 'cross':
        // Back in from the right, over the heading, and down the left margin.
        points.push([base.width + 24, y - 60], [base.width * 0.75, y + 4], [base.width * 0.4, y - 4], [x + 34, y + 4], [x, y + 34], [x, y + h]);
        break;
      case 'off-left':
        // Out of sight beside the page while a section needs its full width.
        points.push([-24, y], [-24, y + 30], [-24, y + h - 30], [-24, y + h]);
        break;
      case 'twist': {
        // A small turn in the thread at each ceremony.
        const r = h / 2;
        points.push([cx, cy - r * 2.6], [cx - r * 0.3, cy + r * 0.5], [cx + r * 0.5, cy + r], [cx + r, cy], [cx + r * 0.3, cy - r * 0.8], [cx - r * 0.7, cy - r * 0.3], [cx - r * 0.3, cy + r * 1.2], [cx, cy + r * 2.8]);
        break;
      }
      case 'bow': {
        // Tied again at the end.
        const a = w / 2;
        points.push([-10, cy + h * 0.25], [cx - a * 1.5, cy + h * 0.3], [cx - a * 0.12, cy + h * 0.04]);
        points.push([cx + a * 0.5, cy - h * 0.42], [cx + a, cy - h * 0.3], [cx + a * 0.8, cy + h * 0.16], [cx, cy + h * 0.06]);
        points.push([cx - a * 0.8, cy + h * 0.16], [cx - a, cy - h * 0.3], [cx - a * 0.5, cy - h * 0.42], [cx + a * 0.12, cy + h * 0.04]);
        points.push([cx + a * 1.5, cy + h * 0.3], [base.width + 10, cy + h * 0.25]);
        break;
      }
      case 'loop': {
        // Once around the date. It leaves towards the muhurtham: beside it on wide screens, below it on phones.
        const em = parseFloat(getComputedStyle(el).fontSize);
        const beside = coilEl ? box(coilEl).x > x + w : false;
        const rx = w / 2 + em * 0.06;
        const ry = em * 0.5;
        const [from, to] = beside ? [-0.5, Math.PI * 2 + 0.3] : [Math.PI + 0.45, -Math.PI - 0.5];
        const steps = 16;
        for (let i = 0; i <= steps; i++) {
          const angle = from + ((to - from) * i) / steps;
          const grow = 1 + (i / steps) * 0.07;
          points.push([cx + Math.cos(angle) * rx * grow, cy - em * 0.12 + Math.sin(angle) * ry * grow]);
        }
        break;
      }
      case 'coil': {
        // Wound tight between the two times of the muhurtham.
        const bottom = y + h;
        const turns = Math.max(5, Math.round(w / 26));
        const step = w / turns;
        points.push([x - 30, bottom]);
        for (let i = 0; i <= turns * 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          points.push([x + (i / 8) * step + Math.sin(angle) * step * 0.62, bottom - ((1 - Math.cos(angle)) * h) / 2]);
        }
        points.push([x + w + 30, bottom], [base.width + 10, bottom + 4]);
        break;
      }
    }
  });
  return points;
}

/** Catmull-Rom through the points, written as cubic curves. */
function toPath(p: Point[]) {
  if (p.length < 2) return '';
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i];
    const b = p[i];
    const c = p[i + 1];
    const e = p[i + 2] ?? c;
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d;
}

/** The one turmeric thread. It is drawn just ahead of the reader as they scroll. */
export function Thread({ layoutKey, active }: { layoutKey: string; active: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const [shape, setShape] = useState({ d: '', width: 0, height: 0 });

  useGSAP(
    () => {
      // The svg is laid over its parent, the invitation.
      const root = svg.current?.parentElement;
      if (!root) return;
      const measure = () => {
        const next = { d: toPath(collect(root)), width: root.offsetWidth, height: root.offsetHeight };
        setShape(old => (old.d === next.d && old.height === next.height ? old : next));
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(root);
      document.fonts.ready.then(measure);
      return () => observer.disconnect();
    },
    { dependencies: [layoutKey], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      const paths = gsap.utils.toArray<SVGPathElement>('path', svg.current);
      if (!shape.d || !paths.length) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const total = paths[0].getTotalLength();
        // How much thread is laid out by the time the reader reaches each height.
        const samples = Array.from({ length: 900 }, (_, i) => {
          const at = (i / 899) * total;
          return { at, y: paths[0].getPointAtLength(at).y };
        });
        let deepest = 0;
        const reach = samples.map(s => ({ at: s.at, y: (deepest = Math.max(deepest, s.y)) }));
        const lengthAt = (y: number) => {
          let at = 0;
          for (const s of reach) if (s.y <= y) at = s.at;
          return at;
        };
        const drawn = { at: 0 };
        const paint = () => {
          for (const path of paths) path.style.strokeDashoffset = String(total - drawn.at);
        };
        for (const path of paths) path.style.strokeDasharray = `${total} ${total}`;
        const draw = gsap.quickTo(drawn, 'at', { duration: 1.1, ease: 'power2.out', onUpdate: paint });
        const follow = (self: ScrollTrigger) => {
          const atEnd = self.progress > 0.995;
          draw(atEnd ? total : lengthAt(self.scroll() + window.innerHeight * 0.8));
        };
        paint();
        // While the parcel is still tied, the thread is on the outside.
        if (!active) return;
        ScrollTrigger.create({ trigger: svg.current!.parentElement, start: 'top top', end: 'bottom bottom', onUpdate: follow, onRefresh: follow });
        return () => {
          for (const path of paths) path.removeAttribute('style');
        };
      });
    },
    { dependencies: [shape, active], revertOnUpdate: true },
  );

  return (
    <svg ref={svg} className="thread" width={shape.width} height={shape.height} viewBox={`0 0 ${shape.width || 1} ${shape.height || 1}`} aria-hidden="true">
      <path className="thread-shade" d={shape.d} />
      <path className="thread-main" d={shape.d} />
    </svg>
  );
}
