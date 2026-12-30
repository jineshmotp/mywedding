/**
 * The opening is two pictures: Palakkad on the left, Thrissur on the right (3D scenes in scripts/places3d). They fill
 * the screen side by side with the lace of her saree between them. When the invitation is opened the lace closes to
 * nothing, they slide into each other, and a grove grows where they meet, so that no join is left to be seen.
 * They come as stills first; then the same scenes play as short silent loops, unless the visitor asks for less motion
 * or less data, or the browser refuses to play them.
 */
export interface Joining {
  /** 0: they touch in the middle. 1: they have grown into each other and no edge is left. */
  melt: number;
  /** The light along the line where they meet. */
  glow: number;
}
export interface TwoLands {
  draw: (state: Joining) => void;
  resize: () => void;
  /** Lets the pictures move, or holds them. */
  play: (on: boolean) => void;
  destroy: () => void;
}

interface Painting {
  src: string;
  width: number;
  height: number;
}

const PAINTINGS: Record<'wide' | 'tall', [Painting, Painting]> = {
  wide: [
    { src: 'palakkad', width: 1800, height: 1800 },
    { src: 'thrissur', width: 1800, height: 1800 },
  ],
  tall: [
    { src: 'palakkad-tall', width: 760, height: 2000 },
    { src: 'thrissur-tall', width: 760, height: 2000 },
  ],
};

const picture = (name: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `./images/${name}.webp`;
  });

export async function showLands(canvas: HTMLCanvasElement, small: boolean, first: Joining): Promise<TwoLands> {
  const ctx = canvas.getContext('2d')!;
  const veil = document.createElement('canvas');
  const soft = veil.getContext('2d')!;
  const painted = new Map<string, HTMLImageElement>();
  const films = new Map<string, HTMLVideoElement>();
  let W = 0;
  let H = 0;
  let dpr = 1;
  let playing = false;
  let tick = 0;
  let last: Joining = { ...first };

  // The lace and the grove are loaded beside the pictures; without them the opening still works.
  const extras: { lace?: HTMLImageElement; grove?: HTMLImageElement } = {};
  const pair = () => PAINTINGS[W / 2 / H < 0.4 ? 'tall' : 'wide'];
  const ready = () => pair().every(art => painted.has(art.src));
  const reach = () => W * (small ? 0.16 : 0.085);

  /** One picture with its inner edge at `x`. */
  const lay = (c: CanvasRenderingContext2D, side: number, x: number) => {
    const art = pair()[side];
    const film = films.get(art.src);
    const img = film && film.readyState > 1 && film.currentTime > 0 ? film : painted.get(art.src)!;
    const k = Math.max((W / 2 + reach()) / art.width, H / art.height);
    c.drawImage(img, side ? x : x - art.width * k, H - art.height * k, art.width * k, art.height * k);
  };

  /** The two borders of the saree, back to back; `open` 1 is their full width. */
  const divide = (open: number) => {
    const { lace } = extras;
    if (!lace || open <= 0.01) return;
    const whole = Math.min(W * (small ? 0.105 : 0.05), H * 0.09);
    const tall = (whole * lace.height) / lace.width;
    const wide = whole * open;
    for (const way of [1, -1]) {
      ctx.save();
      ctx.translate(W / 2, 0);
      ctx.scale(way, 1);
      ctx.globalAlpha = Math.min(1, open * 2.5);
      // Shadows first, then the lace again without them, or each repeat would darken the end of the last.
      ctx.shadowBlur = whole * 0.16;
      for (const shadow of ['rgb(0 0 0 / 0.5)', 'transparent']) {
        ctx.shadowColor = shadow;
        for (let y = 0; y < H; y += tall) ctx.drawImage(lace, -wide, y, wide + 0.5, tall + 1);
      }
      ctx.restore();
    }
  };

  /** The grove, standing on the hem of the pictures where they meet. */
  const grow = (melt: number) => {
    const { grove } = extras;
    const up = Math.min(1, Math.max(0, (melt - 0.12) / 0.8));
    if (!grove || !up) return;
    const [art] = pair();
    const narrow = art.width < 1000;
    const k = Math.max((W / 2 + reach()) / art.width, H / art.height);
    const size = k * (narrow ? 0.56 : 1) * (0.55 + 0.45 * up);
    const foot = H - (narrow ? 96 : 106) * k;
    ctx.globalAlpha = Math.min(1, up * 2.2);
    ctx.drawImage(grove, W / 2 - (grove.width * size) / 2, foot - grove.height * size, grove.width * size, grove.height * size);
    ctx.globalAlpha = 1;
  };

  const draw = (state: Joining) => {
    last = { ...state };
    if (!W || !ready()) return;
    const { melt, glow } = last;
    const half = W / 2;
    const s = melt * reach();
    ctx.clearRect(0, 0, W, H);
    lay(ctx, 0, half + s);
    if (s > 0.5) {
      // Where they lie over each other, the right one comes in like mist.
      soft.globalCompositeOperation = 'source-over';
      soft.clearRect(0, 0, W, H);
      lay(soft, 1, half - s);
      soft.globalCompositeOperation = 'destination-out';
      // Wide in the sky and narrow on the ground, or the people of both would show through each other.
      const bands = 24;
      for (let j = 0; j < bands; j++) {
        const y = Math.floor((j * H) / bands);
        const down = Math.min(1, Math.max(0, (j / bands - 0.32) / 0.26));
        const from = half - s + 2 * s * 0.3 * down * down * (3 - 2 * down);
        const mist = soft.createLinearGradient(from, 0, half + s, 0);
        for (let i = 0; i <= 8; i++) mist.addColorStop(i / 8, `rgb(0 0 0 / ${(1 - (i / 8) ** 2 * (3 - i / 4)).toFixed(3)})`);
        soft.fillStyle = mist;
        soft.fillRect(0, y, half + s, Math.floor(((j + 1) * H) / bands) - y);
      }
      ctx.drawImage(veil, 0, 0);
      // Day on one side and night on the other: evening between them.
      const wide = Math.max(W * 0.36, H * 0.22);
      const dusk = ctx.createRadialGradient(half, H * 0.1, 0, half, H * 0.1, wide);
      dusk.addColorStop(0, `rgb(255 168 120 / ${(0.62 * melt).toFixed(3)})`);
      dusk.addColorStop(0.5, `rgb(246 130 130 / ${(0.3 * melt).toFixed(3)})`);
      dusk.addColorStop(1, 'rgb(200 110 150 / 0)');
      ctx.fillStyle = dusk;
      ctx.fillRect(0, 0, W, H);
      grow(melt);
    } else lay(ctx, 1, half - s);
    divide(1 - Math.min(1, melt * 2.6));
    if (glow > 0.003) {
      const wide = W * (0.05 + 0.3 * glow);
      const light = ctx.createLinearGradient(half - wide, 0, half + wide, 0);
      for (const [at, a] of [[0, 0], [0.36, 0.16], [0.5, 0.95], [0.64, 0.16], [1, 0]]) light.addColorStop(at, `rgb(255 236 190 / ${(a * glow).toFixed(3)})`);
      ctx.fillStyle = light;
      ctx.fillRect(half - wide, 0, wide * 2, H);
    }
  };

  const fetchPaintings = () => Promise.all(pair().filter(art => !painted.has(art.src)).map(async art => painted.set(art.src, await picture(art.src))));

  // The loops have 20 pictures a second, so the screen is painted afresh no more often than that.
  let shownAt = 0;
  const run = (now: number) => {
    tick = requestAnimationFrame(run);
    if (now - shownAt < 45) return;
    shownAt = now;
    if (pair().some(art => (films.get(art.src)?.currentTime ?? 0) > 0)) draw(last);
  };
  const roll = () => {
    const wanted = pair().map(art => art.src);
    films.forEach((film, src) => wanted.includes(src) || film.pause());
    if (!playing) return;
    wanted.forEach(src => {
      let film = films.get(src);
      if (!film) {
        film = document.createElement('video');
        film.muted = film.loop = film.playsInline = true;
        film.preload = 'auto';
        film.src = `./images/${src}.mp4`;
        films.set(src, film);
      }
      film.play().catch(() => {}); // Refused: the still stays.
    });
  };
  const play = (on: boolean) => {
    if (on === playing) return;
    playing = on;
    cancelAnimationFrame(tick);
    if (on) tick = requestAnimationFrame(run);
    else films.forEach(film => film.pause());
    roll();
  };
  const destroy = () => {
    play(false);
    films.forEach(film => film.removeAttribute('src'));
    films.clear();
  };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h || (w === W && h === H)) return;
    W = canvas.width = veil.width = w;
    H = canvas.height = veil.height = h;
    if (ready()) draw(last);
    else fetchPaintings().then(() => draw(last), () => {});
    roll();
  };
  W = canvas.clientWidth || window.innerWidth;
  H = canvas.clientHeight || window.innerHeight;
  const [, lace, grove] = await Promise.all([fetchPaintings(), picture('lace').catch(() => undefined), picture('grove').catch(() => undefined)]);
  Object.assign(extras, { lace, grove });
  W = H = 0;
  resize();
  return { draw, resize, play, destroy };
}
