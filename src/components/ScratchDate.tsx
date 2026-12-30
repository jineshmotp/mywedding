import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import gsap from 'gsap';

/** A golden cover over the date. Rub it away with a finger or the mouse; the button beside it does the same. */
export function ScratchDate({ found, onFound, children }: { found: boolean; onFound: () => void; children: ReactNode }) {
  const cover = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const strokes = useRef(0);

  useEffect(() => {
    const canvas = cover.current;
    if (!canvas) return;
    const paint = () => {
      if (strokes.current || !canvas.clientWidth) return;
      const size = (canvas.width = Math.round(canvas.clientWidth * 2));
      const tall = (canvas.height = Math.round(canvas.clientHeight * 2));
      const c = canvas.getContext('2d', { willReadFrequently: true })!;
      const gold = c.createLinearGradient(0, 0, size, tall);
      [
        [0, '#c8923c'],
        [0.28, '#f1d08a'],
        [0.5, '#d3a04a'],
        [0.74, '#f6dda0'],
        [1, '#bd8431'],
      ].forEach(([at, colour]) => gold.addColorStop(at as number, colour as string));
      c.fillStyle = gold;
      c.fillRect(0, 0, size, tall);
      // Fine sparkle, always the same.
      let seed = 7;
      const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 1500; i++) {
        c.fillStyle = i % 3 ? 'rgb(255 250 225 / 0.5)' : 'rgb(120 70 10 / 0.25)';
        const r = next() * 2 + 0.6;
        c.fillRect(next() * size, next() * tall, r, r);
      }
    };
    paint();
    const watcher = new ResizeObserver(paint);
    watcher.observe(canvas);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (found && cover.current) gsap.to(cover.current, { autoAlpha: 0, duration: 0.6 });
  }, [found]);

  const rub = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = cover.current;
    if (!canvas || !last.current || found) return;
    const box = canvas.getBoundingClientRect();
    const scale = canvas.width / box.width;
    const to = { x: (e.clientX - box.left) * scale, y: (e.clientY - box.top) * scale };
    const c = canvas.getContext('2d', { willReadFrequently: true })!;
    c.globalCompositeOperation = 'destination-out';
    c.lineCap = 'round';
    c.lineWidth = canvas.width * 0.2;
    c.beginPath();
    c.moveTo(last.current.x, last.current.y);
    c.lineTo(to.x, to.y);
    c.stroke();
    last.current = to;
    if (++strokes.current % 5 === 0) look();
  };
  /** Enough gold gone? */
  const look = () => {
    const canvas = cover.current;
    if (!canvas || found) return;
    const c = canvas.getContext('2d', { willReadFrequently: true })!;
    const { data } = c.getImageData(0, 0, canvas.width, canvas.height);
    let clear = 0;
    let seen = 0;
    for (let i = 3; i < data.length; i += 4 * 97) {
      seen++;
      if (data[i] < 90) clear++;
    }
    if (clear / seen > 0.36) onFound();
  };
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const scale = e.currentTarget.width / box.width;
    last.current = { x: (e.clientX - box.left) * scale, y: (e.clientY - box.top) * scale };
    e.currentTarget.setPointerCapture(e.pointerId);
    rub(e);
  };
  const up = () => {
    if (last.current) look();
    last.current = null;
  };

  return (
    <span className="day" data-found={found}>
      {children}
      <canvas ref={cover} className="day-cover" aria-hidden="true" onPointerDown={down} onPointerMove={rub} onPointerUp={up} onPointerCancel={up} />
    </span>
  );
}
