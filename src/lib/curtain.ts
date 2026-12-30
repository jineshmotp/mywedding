/**
 * The two cloths of the opening: his shirt on the left, her skirt on the right, each edged with the lace of
 * her saree. The cloth is drawn as narrow upright strips; squeezing them unevenly gives the folds.
 */
export interface Curtain {
  /** 0 is closed, 1 is drawn fully aside. */
  draw: (open: number) => void;
  resize: () => void;
}

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

export async function hangCurtain(canvas: HTMLCanvasElement, small: boolean): Promise<Curtain> {
  const [his, hers, lace] = await Promise.all(['cloth_his', 'cloth_hers', 'lace'].map(name => load(`./images/${name}.webp`)));
  const ctx = canvas.getContext('2d')!;
  let W = 0;
  let H = 0;
  let cloths: HTMLCanvasElement[] = [];
  let last = 0;

  const weave = (tile: HTMLImageElement, right: boolean) => {
    const cloth = document.createElement('canvas');
    cloth.width = Math.ceil(W / 2);
    cloth.height = H;
    const c = cloth.getContext('2d')!;
    const pattern = c.createPattern(tile, 'repeat')!;
    c.fillStyle = pattern;
    c.fillRect(0, 0, cloth.width, H);
    // The lace runs down the edge where the two cloths meet.
    const wide = Math.min(W * (small ? 0.105 : 0.05), H * 0.09);
    const tall = (wide * lace.height) / lace.width;
    c.save();
    if (right) {
      c.translate(cloth.width, 0);
      c.scale(-1, 1);
    }
    // Shadows first, then the lace again without them, or each repeat would darken the end of the last.
    c.shadowBlur = wide * 0.16;
    for (const shadow of ['rgb(0 0 0 / 0.5)', 'transparent']) {
      c.shadowColor = shadow;
      for (let y = 0; y < H; y += tall) c.drawImage(lace, cloth.width - wide, y, wide, tall + 1);
    }
    c.restore();
    return cloth;
  };

  const draw = (open: number) => {
    last = open;
    ctx.clearRect(0, 0, W, H);
    const half = W / 2;
    const strips = small ? 44 : 72;
    const folds = small ? 4.5 : 7;
    const gather = Math.min(1, open * 1.7);
    // Drawn aside, each cloth is gathered to a narrow bundle and then leaves the screen.
    const width = half * (1 - 0.7 * gather);
    const away = half * 0.36 * Math.max(0, (open - 0.55) / 0.45);
    [0, 1].forEach(side => {
      const cloth = cloths[side];
      const at = (u: number) => u - ((0.5 + 0.35 * gather) / (2 * Math.PI * folds)) * Math.sin(2 * Math.PI * folds * u);
      for (let i = 0; i < strips; i++) {
        const u = i / strips;
        const v = (i + 1) / strips;
        const from = at(u) * width - away;
        const to = at(v) * width - away;
        const w = to - from + 1;
        const sx = u * cloth.width;
        const sw = cloth.width / strips;
        // Counted from the outer edge of the screen; the right side mirrors the left.
        const x = side ? W - to - 1 : from;
        ctx.drawImage(cloth, side ? cloth.width - sx - sw : sx, 0, sw, H, x, 0, w, H);
        const light = Math.cos(2 * Math.PI * folds * (u + 0.5 / strips) + 0.7);
        const deep = 0.2 + 0.24 * gather;
        ctx.fillStyle = light > 0 ? `rgb(255 235 225 / ${(light * deep * 0.38).toFixed(3)})` : `rgb(12 0 12 / ${(-light * deep * 1.35).toFixed(3)})`;
        ctx.fillRect(x, 0, w, H);
      }
    });
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h || (w === W && h === H)) return;
    W = canvas.width = w;
    H = canvas.height = h;
    cloths = [weave(his, false), weave(hers, true)];
    draw(last);
  };
  resize();
  return { draw, resize };
}
