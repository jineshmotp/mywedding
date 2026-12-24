/** Runs in the page: turns a flat drawing into a watercolour one. Pigment varies, edges pool, paper grain shows. */
export function paint(ctx, w, h, { wash = 0.13, grain = 0.05, pool = 0.5, radius = 5, tile = false, seed = 3 } = {}) {
  const lattice = {};
  const at = (x, y, o, p) => { if (tile) { x = ((x % p) + p) % p; y = ((y % p) + p) % p; } const k = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(o + seed, 1274126177)) | 0; if (lattice[k] === undefined) { let t = Math.imul(k ^ (k >>> 15), 2246822507); t = Math.imul(t ^ (t >>> 13), 3266489909); lattice[k] = ((t ^ (t >>> 16)) >>> 0) / 4294967295; } return lattice[k]; };
  const noise = (x, y, size, o) => { const p = Math.round(w / size), fx = x / size, fy = y / size, ix = Math.floor(fx), iy = Math.floor(fy); let a = fx - ix, b = fy - iy; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return (at(ix, iy, o, p) * (1 - a) + at(ix + 1, iy, o, p) * a) * (1 - b) + (at(ix, iy + 1, o, p) * (1 - a) + at(ix + 1, iy + 1, o, p) * a) * b; };
  const soft = new OffscreenCanvas(w, h), sx = soft.getContext('2d'); sx.filter = `blur(${radius}px)`; for (const o of tile ? [-w, 0, w] : [0]) { sx.drawImage(ctx.canvas, o, 0); if (tile) { sx.drawImage(ctx.canvas, o, -h); sx.drawImage(ctx.canvas, o, h); } }
  const A = ctx.getImageData(0, 0, w, h), B = sx.getImageData(0, 0, w, h), a = A.data, b = B.data;
  const big = w / Math.max(2, Math.round(w / 170)), mid = w / Math.max(3, Math.round(w / 46));
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    if (!a[i + 3]) continue;
    const n = (noise(x, y, big, 1) - 0.5) * 2 * wash + (noise(x, y, mid, 2) - 0.5) * wash + (at(x, y, 9, w) - 0.5) * grain * 2;
    // Pigment settles where a colour meets a lighter one.
    const la = a[i] + a[i + 1] + a[i + 2], lb = b[i + 3] ? b[i] + b[i + 1] + b[i + 2] : la, edge = Math.max(-0.16, Math.min(0.16, ((la - lb) / 765) * pool)) - (1 - b[i + 3] / 255) * 0.16 * pool;
    for (let c = 0; c < 3; c++) { const v = a[i + c]; a[i + c] = v + (n > 0 ? (255 - v) * n * 1.2 : v * n) + 255 * edge; }
  }
  ctx.putImageData(A, 0, 0);
}
