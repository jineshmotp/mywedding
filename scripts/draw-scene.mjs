// Draws the layers of the gatehouse scene into public/scene.
// Only needed when the drawing itself changes: npm i --no-save playwright-core, then node scripts/draw-scene.mjs
// Units: 1 unit = the CSS length --u. Sizes here must match src/components/Gate.css.
import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
const out = new URL('../public/scene/', import.meta.url).pathname;
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();

const drawn = await page.evaluate(async () => {
  let seed = 7;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const defs = `<defs>
  <linearGradient id="wd" x2="1" y2="0"><stop stop-color="#6e3320"/><stop offset=".5" stop-color="#8f4a2b"/><stop offset="1" stop-color="#6a2f1d"/></linearGradient>
  <linearGradient id="br" x2="1" y2="0"><stop stop-color="#a9691a"/><stop offset=".45" stop-color="#ffe08a"/><stop offset="1" stop-color="#9a5a12"/></linearGradient>
  <linearGradient id="lat" x2="0" y2="1"><stop stop-color="#e08a5c"/><stop offset="1" stop-color="#a84f3a"/></linearGradient>
  <filter id="s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#1a0b2e" flood-opacity=".5"/></filter></defs>`;
  const make = () => {
    let o = '';
    return {
      add: s => (o += s),
      path: (d, f, x = '') => (o += `<path d="${d}" fill="${f}" ${x} />`),
      rect: (x, y, w, h, f, e = '') => (o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e} />`),
      get: () => o,
    };
  };
  const tiles = (g, x0, x1, y, h, rows, n) => {
    for (let r = 0; r < rows; r++) {
      const w = (x1 - x0) / n, y0 = y + (h * r) / rows;
      for (let i = 0; i < n; i++) g.path(`M${x0 + i * w} ${y0 - 1}h${w}v${(h / rows) * 0.7}q${-w / 2} ${(h / rows) * 0.75} ${-w} 0Z`, ['#c4502f', '#b34529', '#d2603a', '#bb4b2d'][Math.floor(R() * 4)], 'stroke="#7c2a20" stroke-width=".6"');
    }
  };
  const list = [];
  const save = (name, w, h, scale, body, q = 0.86) => list.push({ name, w, h, scale, q, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}">${defs}${body}</svg>` });

  // Gatehouse, 360 x 440. Doorway: x 106..254, y 188..410. Ground at y 410.
  {
    const g = make(), cx = 180, G = 410, hw = 112, dw = 74, dt = G - 222, rt = G - 250;
    const wall = (x, y, w, h, f) => g.rect(x, y, w, h, f);
    g.add('<g filter="url(#s)">');
    for (const s of [-1, 1]) {
      const x = s < 0 ? cx - hw : cx + dw;
      wall(x, rt, hw - dw, 250, '#f7e3c0'); wall(x, G - 42, hw - dw, 42, '#a84f3a');
      wall(s < 0 ? cx - dw - 11 : cx + dw, dt - 11, 11, G - dt + 11, '#5b2a1e');
      wall(cx + s * (hw - 9) - 9, rt, 18, 250, 'url(#wd)'); wall(cx + s * (hw - 9) - 13, G - 18, 26, 18, '#5b2a1e');
    }
    wall(cx - dw - 11, rt, 2 * dw + 22, dt - rt, '#5b2a1e');
    g.add('</g><g filter="url(#s)">');
    const rb = rt + 16, ry = rt - 74, e = hw + 44;
    const slope = `M${cx - hw * 0.62} ${ry}L${cx + hw * 0.62} ${ry}Q${cx + hw} ${rb - 26} ${cx + e} ${rb - 6}L${cx + e - 4} ${rb + 8}L${cx - e + 4} ${rb + 8}L${cx - e} ${rb - 6}Q${cx - hw} ${rb - 26} ${cx - hw * 0.62} ${ry}Z`;
    g.path(slope, '#7c2a20'); g.add(`<clipPath id="rf"><path d="${slope}"/></clipPath><g clip-path="url(#rf)">`);
    tiles(g, cx - e, cx + e, ry, rb - ry, 6, 24); g.add('</g>');
    g.rect(cx - e + 4, rb + 2, 2 * e - 8, 8, 'url(#wd)');
    for (let x = cx - e + 12; x < cx + e - 8; x += 12) g.path(`M${x - 4} ${rb + 10}h8l-4 9Z`, '#8f4a2b');
    const gy = ry - 58, gw = hw * 0.68;
    g.path(`M${cx} ${gy}Q${cx + gw * 0.35} ${ry - 24} ${cx + gw} ${ry + 6}L${cx - gw} ${ry + 6}Q${cx - gw * 0.35} ${ry - 24} ${cx} ${gy}Z`, '#c4502f', 'stroke="#6a2f1d" stroke-width="5"');
    g.path(`M${cx} ${gy + 16}Q${cx + gw * 0.28} ${ry - 16} ${cx + gw * 0.68} ${ry + 3}L${cx - gw * 0.68} ${ry + 3}Q${cx - gw * 0.28} ${ry - 16} ${cx} ${gy + 16}Z`, '#4a1d16');
    for (let i = -6; i <= 6; i++) g.add(`<path d="M${cx + i * 8} ${ry + 3}V${ry + 3 - (42 - Math.abs(i) * 5.6) * 0.86}" stroke="#d9964f" stroke-width="2"/>`);
    g.path(`M${cx - 6} ${gy + 3}Q${cx - 9} ${gy - 8} ${cx} ${gy - 12}L${cx} ${gy - 22}L${cx} ${gy - 12}Q${cx + 9} ${gy - 8} ${cx + 6} ${gy + 3}Z`, 'url(#br)', 'stroke="#e8b54a" stroke-width="2"');
    g.add('</g>');
    save('gate', 360, 440, 3, `<svg width="360" height="440" viewBox="0 0 360 440">${g.get()}</svg>`);
  }
  // One door leaf, 74 x 222. The other is the same picture turned over.
  {
    const g = make(); g.rect(0, 0, 74, 222, 'url(#wd)'); g.rect(0.8, 0.8, 72.4, 220.4, 'none', 'stroke="#3f1a14" stroke-width="1.6"');
    for (const [a, b] of [[0.05, 0.3], [0.35, 0.6], [0.65, 0.94]]) {
      g.rect(10, a * 222, 54, (b - a) * 222, '#5f2a1b', 'stroke="#b06a3c" stroke-width="1"');
      const mx = 37, my = ((a + b) / 2) * 222;
      for (let i = 0; i < 8; i++) { const q = (i * Math.PI) / 4, r = 15; g.path(`M${mx} ${my}Q${mx + Math.cos(q - 0.4) * r} ${my + Math.sin(q - 0.4) * r} ${mx + Math.cos(q) * r * 1.2} ${my + Math.sin(q) * r * 1.2}Q${mx + Math.cos(q + 0.4) * r} ${my + Math.sin(q + 0.4) * r} ${mx} ${my}Z`, '#d9964f'); }
    }
    for (const v of [0.325, 0.625]) for (let t = 0.1; t < 1; t += 0.2) g.add(`<circle cx="${74 * t}" cy="${222 * v}" r="3.4" fill="url(#br)"/>`);
    g.add('<circle cx="63" cy="118" r="7" fill="none" stroke="url(#br)" stroke-width="3"/>');
    save('door', 74, 222, 5, g.get());
  }
  // Garden wall, repeats every 440. 112 high.
  {
    const g = make(); g.rect(0, 16, 440, 96, 'url(#lat)');
    for (let y = 0, r = 0; r < 6; y += 18, r++) for (let i = -1; i < 11; i++) { const k = 0.1 + ((i * 7 + r * 5 + 40) % 10) * 0.022; const x = i * 44 + (r % 2) * 22; g.rect(x, 22 + y, 42, 16, '#8c3a30', `rx="2" opacity="${i === -1 || i === 10 ? 0.2 : k}"`); }
    tiles(g, 0, 440, 0, 24, 2, 34);
    save('wall', 440, 112, 2, g.get());
  }
  // Standing brass lamp without flames, 80 x 150. Cups at (11,49) (40,45) (69,49).
  {
    const g = make(), x = 40, y = 146; g.add('<g filter="url(#s)">');
    g.path(`M${x - 26} ${y}Q${x - 22} ${y - 11} ${x - 6} ${y - 15}h12Q${x + 22} ${y - 11} ${x + 26} ${y}Z`, 'url(#br)'); g.rect(x - 4, y - 92, 8, 80, 'url(#br)');
    [[30, 9], [52, 7], [74, 9]].forEach(([k, r]) => g.add(`<ellipse cx="${x}" cy="${y - k}" rx="${r}" ry="5" fill="url(#br)"/>`));
    g.path(`M${x - 32} ${y - 100}Q${x} ${y - 108} ${x + 32} ${y - 100}Q${x + 20} ${y - 86} ${x} ${y - 85}Q${x - 20} ${y - 86} ${x - 32} ${y - 100}Z`, 'url(#br)');
    g.path(`M${x - 5} ${y - 102}Q${x - 9} ${y - 118} ${x} ${y - 132}Q${x + 9} ${y - 118} ${x + 5} ${y - 102}Z`, 'url(#br)'); g.add('</g>');
    save('lamp', 80, 150, 4, g.get());
  }
  // Clay lamp, 40 x 20.
  { const g = make(); g.path('M3 5Q20 12 37 5Q33 19 20 19Q7 19 3 5Z', '#8f3b22'); g.path('M3 5Q20 12 37 5Q20 -1 3 5Z', '#ffcf7d'); save('diya', 40, 20, 5, g.get()); }
  // Coconut palm, 260 x 380.
  {
    const g = make(), x = 120, y = 380, h = 262, lean = 26, c = '#432058', c2 = '#5f2e70', tx = x + lean, ty = y - h, b = 7;
    g.path(`M${x - b} ${y}Q${x + lean * 0.1 - b} ${y - h * 0.5} ${tx - b * 0.45} ${ty}L${tx + b * 0.45} ${ty}Q${x + lean * 0.1 + b * 1.1} ${y - h * 0.5} ${x + b * 1.2} ${y}Z`, c);
    for (const a0 of [-3.2, -2.9, -2.5, -2.05, -1.55, -1.1, -0.65, -0.2, 0.1]) {
      const L = h * (0.38 + R() * 0.07), a = a0 + (R() - 0.5) * 0.15, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.62 + L * 0.34, qx = tx + Math.cos(a) * L * 0.55, qy = ty + Math.sin(a) * L * 0.95 - L * 0.1;
      let up = '';
      for (let t = 0.06; t <= 1; t += 0.04) {
        const X = (1 - t) ** 2 * tx + 2 * t * (1 - t) * qx + t * t * ex, Y = (1 - t) ** 2 * ty + 2 * t * (1 - t) * qy + t * t * ey;
        const dx = 2 * (1 - t) * (qx - tx) + 2 * t * (ex - qx), dy = 2 * (1 - t) * (qy - ty) + 2 * t * (ey - qy), n = Math.hypot(dx, dy), l = L * 0.25 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) + 2, ux = dx / n, uy = dy / n;
        up += `M${X} ${Y}L${X + ux * l * 0.7 - uy * l * 0.25} ${Y + uy * l * 0.7 + l * 0.62}M${X} ${Y}L${X + ux * l * 0.75 + uy * l * 0.5} ${Y + uy * l * 0.75 - ux * l * 0.4 * Math.sign(ux || 1)}`;
      }
      g.add(`<path d="${up}" stroke="${a0 > -1.6 ? c : c2}" stroke-width="2.3" stroke-linecap="round"/><path d="M${tx} ${ty}Q${qx} ${qy} ${ex} ${ey}" stroke="${c2}" stroke-width="2.2" fill="none"/>`);
    }
    for (const k of [-1, 0, 1]) g.add(`<circle cx="${tx + k * 6}" cy="${ty + 7}" r="5" fill="${c}"/>`);
    save('palm', 260, 380, 2.5, g.get());
  }
  // Leaves in front, 240 x 230, growing from the lower left.
  {
    const g = make(), x = 40, y = 235;
    [[-2.1, 0.9, '#17442f'], [-1.45, 1.02, '#2c7a48'], [-0.95, 0.94, '#1d5a3a'], [-0.5, 0.86, '#1a4d38']].forEach(([a, l, c]) => {
      const L = 215 * l, ex = Math.cos(a) * L, ey = Math.sin(a) * L, nx = -Math.sin(a), ny = Math.cos(a);
      g.path(`M${x} ${y}Q${x + ex * 0.5 + nx * 46} ${y + ey * 0.62 + ny * 46} ${x + ex} ${y + ey}Q${x + ex * 0.45 - nx * 46} ${y + ey * 0.55 - ny * 46} ${x} ${y}Z`, c, 'filter="url(#s)"');
      g.add(`<path d="M${x} ${y}Q${x + ex * 0.48} ${y + ey * 0.58} ${x + ex} ${y + ey}" stroke="#9fce7a" stroke-width="2.2" fill="none" opacity=".8"/>`);
    });
    save('leaves', 240, 230, 2.5, g.get());
  }
  const b64 = async blob => { const u = new Uint8Array(await blob.arrayBuffer()); let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(t); };
  const files = [];
  for (const s of list) {
    const im = new Image(); im.src = URL.createObjectURL(new Blob([s.svg], { type: 'image/svg+xml' })); await im.decode();
    const c = new OffscreenCanvas(s.w * s.scale, s.h * s.scale); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    files.push([s.name, await b64(await c.convertToBlob({ type: 'image/webp', quality: s.q }))]);
  }
  return files;
});
for (const [name, data] of drawn) writeFileSync(`${out}${name}.webp`, Buffer.from(data, 'base64'));
await browser.close();
