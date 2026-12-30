import { useEffect, useRef, type CSSProperties } from 'react';

const COLOURS = [
  ['#d9480f', '#ff922b'],
  ['#c2255c', '#f06595'],
  ['#087f5b', '#20c997'],
  ['#6741d9', '#9775fa'],
  ['#e03131', '#ff8787'],
  ['#c77700', '#ffc107'],
];
/** Seconds that a shell lives, and the pause before the next one goes up. */
const LIFE = 2.8;
const GAP = 0.42;

interface Shell {
  born: number;
  x: number;
  y: number;
  size: number;
  colour: string[];
  rays: [number, number, number][];
}

/** The fireworks of the pooram: one shell after another for as long as they are on the screen. */
export function Fireworks({ className, style }: { className?: string; style?: CSSProperties }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let last = 0;
    let next = 0;
    let count = 0;
    let shells: Shell[] = [];

    const launch = (now: number, W: number, H: number): Shell => {
      const size = H * (0.2 + Math.random() * 0.16);
      // Each goes up away from the one before.
      const place = (count * 0.382 + Math.random() * 0.12) % 1;
      return {
        born: now,
        x: size + place * (W - 2 * size),
        y: size * 1.05 + Math.random() * (H * 0.86 - 2 * size),
        size,
        colour: COLOURS[count++ % COLOURS.length],
        rays: Array.from({ length: 58 }, () => {
          const z = Math.random() * 2 - 1;
          const turn = Math.random() * Math.PI * 2;
          const flat = Math.sqrt(1 - z * z);
          return [Math.cos(turn) * flat, Math.sin(turn) * flat, 0.86 + Math.random() * 0.18];
        }),
      };
    };

    const draw = (ms: number) => {
      frame = requestAnimationFrame(draw);
      if (ms - last < 32) return;
      last = ms;
      const now = ms / 1000;
      const { width: W, height: H } = el;
      if (now >= next) {
        shells.push(launch(now, W, H));
        next = now + GAP * (0.6 + Math.random() * 0.8);
      }
      shells = shells.filter(shell => now - shell.born < LIFE);
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round';
      for (const { born, x, y, size, colour, rays } of shells) {
        const life = (now - born) / LIFE;
        const grown = 1 - (1 - Math.min(1, life * 2.2)) ** 3;
        const tail = Math.max(0, life * 1.7 - 0.6);
        const fall = size * 0.42 * life * life;
        ctx.globalAlpha = 1 - Math.max(0, (life - 0.5) / 0.5) ** 1.5;
        const at = (ray: Shell['rays'][number], t: number) => {
          const far = size * ray[2] * grown * (1 - (1 - t) ** 2);
          return [x + ray[0] * far, y + ray[1] * far + fall * t * t] as const;
        };
        ctx.strokeStyle = colour[0];
        ctx.lineWidth = Math.max(1, size * 0.012);
        ctx.beginPath();
        for (const ray of rays) {
          ctx.moveTo(...at(ray, Math.min(0.94, 0.3 + tail)));
          ctx.quadraticCurveTo(...at(ray, 0.72), ...at(ray, 1));
        }
        ctx.stroke();
        ctx.fillStyle = colour[1];
        ctx.beginPath();
        rays.forEach((ray, i) => {
          if (life > 0.45 && Math.sin(i * 2.4 + life * 60) < -0.2) return; // They glitter as they fall.
          const [px, py] = at(ray, 1);
          ctx.moveTo(px, py);
          ctx.arc(px, py, size * 0.022, 0, Math.PI * 2);
        });
        ctx.fill();
      }
    };

    const fit = () => {
      const sharp = Math.min(window.devicePixelRatio || 1, 1.5);
      el.width = Math.round(el.clientWidth * sharp);
      el.height = Math.round(el.clientHeight * sharp);
    };
    const size = new ResizeObserver(fit);
    size.observe(el);
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    seen.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      seen.disconnect();
    };
  }, []);

  return <canvas ref={canvas} className={className} style={style} aria-hidden="true" />;
}
