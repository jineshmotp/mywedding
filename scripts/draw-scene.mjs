// Draws the watercolour layers of the letter, the gatehouse and the pond into public/scene.
// Only needed when a drawing changes: npm i --no-save playwright-core, then node scripts/draw-scene.mjs
// Units: 1 unit = the CSS length --u. Sizes must match src/components/Letter.css.
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { paint } from './paint.mjs';
const out = new URL('../public/scene/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await page.addScriptTag({ content: `window.paint = ${paint.toString()}` });

const drawn = await page.evaluate(async () => {
  let seed = 7;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const INK = '#7a5140';
  const defs = `<defs>
  <linearGradient id="wd" x2="1" y2="0"><stop stop-color="#8f5b43"/><stop offset=".5" stop-color="#b17a58"/><stop offset="1" stop-color="#8a5640"/></linearGradient>
  <linearGradient id="br" x2="1" y2="0"><stop stop-color="#b98a3c"/><stop offset=".45" stop-color="#f7dd9a"/><stop offset="1" stop-color="#b07c35"/></linearGradient>
  <linearGradient id="lat" x2="0" y2="1"><stop stop-color="#e8b998"/><stop offset="1" stop-color="#cf937a"/></linearGradient>
  <filter id="wob" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#6b4a3a" flood-opacity=".28"/></filter></defs>`;
  const make = () => {
    let o = '';
    return {
      add: s => (o += s),
      path: (d, f, x = '') => (o += `<path d="${d}" fill="${f}" ${x} />`),
      rect: (x, y, w, h, f, e = '') => (o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e} />`),
      get: () => o,
    };
  };
  const line = (w = 0.9, o = 0.75) => `stroke="${INK}" stroke-width="${w}" stroke-opacity="${o}"`;
  const tiles = (g, x0, x1, y, h, rows, n) => {
    for (let r = 0; r < rows; r++) {
      const w = (x1 - x0) / n, y0 = y + (h * r) / rows;
      for (let i = 0; i < n; i++) g.path(`M${x0 + i * w} ${y0 - 1}h${w}v${(h / rows) * 0.7}q${-w / 2} ${(h / rows) * 0.75} ${-w} 0Z`, ['#cf7d5c', '#c26c4e', '#dc9070', '#c8765a'][Math.floor(R() * 4)], line(0.8, 0.6));
    }
  };
  const list = [];
  const save = (name, w, h, scale, body, opt = {}) => list.push({ name, w, h, scale, opt, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}">${defs}${opt.straight ? body : `<g filter="url(#wob)">${body}</g>`}</svg>` });

  // ---- small flowers and leaves used in several places
  const blossom = (g, x, y, r, c = '#fffaf0', heart = '#e9b64f') => { const t = R() * 72; for (let i = 0; i < 5; i++) g.add(`<ellipse cx="${x}" cy="${y - r * 0.58}" rx="${r * 0.34}" ry="${r * 0.5}" fill="${c}" ${line(0.5, 0.45)} transform="rotate(${t + i * 72} ${x} ${y})"/>`); g.add(`<circle cx="${x}" cy="${y}" r="${r * 0.2}" fill="${heart}"/>`); };
  const blade = (g, x, y, l, a, c, w = 0.24) => { const ex = Math.cos(a) * l, ey = Math.sin(a) * l, nx = -Math.sin(a) * l * w, ny = Math.cos(a) * l * w; g.path(`M${x} ${y}Q${x + ex * 0.5 + nx} ${y + ey * 0.5 + ny} ${x + ex} ${y + ey}Q${x + ex * 0.5 - nx} ${y + ey * 0.5 - ny} ${x} ${y}Z`, c, line(0.6, 0.45)); g.add(`<path d="M${x} ${y}L${x + ex * 0.92} ${y + ey * 0.92}" stroke="#f3f4d8" stroke-width=".9" opacity=".6"/>`); };
  const lotus = (g, x, y, s, c1 = '#f3b9bd', c2 = '#e58e9b') => { for (const [a, l, w, c] of [[-2.75, 40, 0.3, c2], [-0.39, 40, 0.3, c2], [-2.35, 46, 0.3, c1], [-0.79, 46, 0.3, c1], [-1.95, 52, 0.29, c2], [-1.19, 52, 0.29, c2], [-1.57, 56, 0.3, c1]]) { const L = l * s, ex = Math.cos(a) * L, ey = Math.sin(a) * L, nx = -Math.sin(a) * L * w, ny = Math.cos(a) * L * w; g.path(`M${x} ${y}Q${x + ex * 0.45 + nx} ${y + ey * 0.45 + ny} ${x + ex} ${y + ey}Q${x + ex * 0.45 - nx} ${y + ey * 0.45 - ny} ${x} ${y}Z`, c, `stroke="#a65a66" stroke-width="${0.9 * s}" stroke-opacity=".6"`); } };

  // A banana leaf lying along x from 0 to L, half width W, with midrib, veins and a few splits at the edge.
  const GREENS = ['#7fae6b', '#6a9e60', '#92bb78', '#5d9159', '#88b471'];
  let leafNo = 0;
  const bananaLeaf = (L, W, { splits = 5, rib = 5, step = 7 } = {}) => {
    const id = `bl${leafNo++}`, half = t => W * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.94)), 0.42) * (t > 0.86 ? Math.sqrt(Math.max(0, (1 - t) / 0.14)) : 1);
    let top = '', low = ''; for (let i = 0; i <= 90; i++) { const t = i / 90, w = half(t) + (R() - 0.5) * 2; top += `L${t * L} ${-w}`; low = `L${t * L} ${w}` + low; }
    let o = `<clipPath id="${id}"><path d="M0 0${top}${low}Z"/></clipPath><g clip-path="url(#${id})"><rect x="0" y="${-W * 1.1}" width="${L}" height="${W * 2.2}" fill="#78a967"/>`;
    const lean = W * 0.55;
    for (const s of [-1, 1]) for (let x = -lean; x < L; x += step) o += `<path d="M${x} 0Q${x + lean * 0.35} ${s * W * 0.6} ${x + lean} ${s * W * 1.1}h${step + 1}Q${x + step + lean * 0.35} ${s * W * 0.6} ${x + step + 1} 0Z" fill="${GREENS[Math.floor(R() * 5)]}"/><path d="M${x} 0Q${x + lean * 0.35} ${s * W * 0.6} ${x + lean} ${s * W * 1.1}" fill="none" stroke="#dcebb6" stroke-width=".7" opacity=".4"/>`;
    o += '</g>';
    o += `<path d="M0 0${top}${low}Z" fill="none" stroke="#3f6f47" stroke-width="1.4" stroke-opacity=".7"/>`;
    for (let i = 0; i < splits; i++) { const t = 0.12 + (0.74 * (i + R() * 0.6)) / splits, sgn = i % 2 ? 1 : -1, w = half(t), x = t * L; o += `<path d="M${x - 4} ${sgn * (w + 3)}L${x - W * 0.18} ${sgn * w * 0.62}L${x + 5} ${sgn * (w + 3)}Z" fill="#000" class="cut"/>`; }
    return o + `<path d="M-6 ${-rib}L${L * 0.985} -.6v1.2L-6 ${rib}Z" fill="#dfe9ae" stroke="#5c8450" stroke-width=".8"/>`;
  };
  // Splits are holes, so they are cut out with a mask.
  const cutLeaf = (w, h, inner) => { const cuts = (inner.match(/<path[^>]*class="cut"\/>/g) || []).join(''); const id = `m${leafNo++}`; return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-9999" y="-9999" width="19998" height="19998"><rect x="-9999" y="-9999" width="19998" height="19998" fill="#fff"/>${cuts}</mask><g mask="url(#${id})">${inner.replace(/<path[^>]*class="cut"\/>/g, '')}</g>`; };

  // Gatehouse, 360 x 440. Doorway: x 106..254, y 188..410. Ground at y 410.
  {
    const g = make(), cx = 180, G = 410, hw = 112, dw = 74, dt = G - 222, rt = G - 250, wall = (x, y, w, h, f) => g.rect(x, y, w, h, f, line());
    g.add('<g filter="url(#s)">');
    for (const s of [-1, 1]) {
      const x = s < 0 ? cx - hw : cx + dw;
      wall(x, rt, hw - dw, 250, '#fbf0da'); wall(x, G - 42, hw - dw, 42, '#d39a80');
      wall(s < 0 ? cx - dw - 11 : cx + dw, dt - 11, 11, G - dt + 11, '#7f4f3b');
      wall(cx + s * (hw - 9) - 9, rt, 18, 250, 'url(#wd)'); wall(cx + s * (hw - 9) - 13, G - 18, 26, 18, '#8b5a45');
    }
    wall(cx - dw - 11, rt, 2 * dw + 22, dt - rt, '#7f4f3b'); g.add('</g><g filter="url(#s)">');
    const rb = rt + 16, ry = rt - 74, e = hw + 44;
    const slope = `M${cx - hw * 0.62} ${ry}L${cx + hw * 0.62} ${ry}Q${cx + hw} ${rb - 26} ${cx + e} ${rb - 6}L${cx + e - 4} ${rb + 8}L${cx - e + 4} ${rb + 8}L${cx - e} ${rb - 6}Q${cx - hw} ${rb - 26} ${cx - hw * 0.62} ${ry}Z`;
    g.path(slope, '#b5674c'); g.add(`<clipPath id="rf"><path d="${slope}"/></clipPath><g clip-path="url(#rf)">`); tiles(g, cx - e, cx + e, ry, rb - ry, 6, 24); g.add('</g>'); g.path(slope, 'none', line(1.4));
    g.rect(cx - e + 4, rb + 2, 2 * e - 8, 8, 'url(#wd)', line());
    for (let x = cx - e + 12; x < cx + e - 8; x += 12) g.path(`M${x - 4} ${rb + 10}h8l-4 9Z`, '#a8704f', line(0.6));
    const gy = ry - 58, gw = hw * 0.68;
    g.path(`M${cx} ${gy}Q${cx + gw * 0.35} ${ry - 24} ${cx + gw} ${ry + 6}L${cx - gw} ${ry + 6}Q${cx - gw * 0.35} ${ry - 24} ${cx} ${gy}Z`, '#d98a69', 'stroke="#8a5640" stroke-width="4"');
    g.path(`M${cx} ${gy + 16}Q${cx + gw * 0.28} ${ry - 16} ${cx + gw * 0.68} ${ry + 3}L${cx - gw * 0.68} ${ry + 3}Q${cx - gw * 0.28} ${ry - 16} ${cx} ${gy + 16}Z`, '#77483a');
    for (let i = -6; i <= 6; i++) g.add(`<path d="M${cx + i * 8} ${ry + 3}V${ry + 3 - (42 - Math.abs(i) * 5.6) * 0.86}" stroke="#eac089" stroke-width="2"/>`);
    g.path(`M${cx - 6} ${gy + 3}Q${cx - 9} ${gy - 8} ${cx} ${gy - 12}L${cx} ${gy - 22}L${cx} ${gy - 12}Q${cx + 9} ${gy - 8} ${cx + 6} ${gy + 3}Z`, 'url(#br)', 'stroke="#b98a3c" stroke-width="1.6"'); g.add('</g>');
    save('gate', 360, 440, 3, `<svg width="360" height="440" viewBox="0 0 360 440">${g.get()}</svg>`);
  }
  // One door leaf, 74 x 222.
  {
    const g = make(); g.rect(0, 0, 74, 222, 'url(#wd)'); g.rect(0.8, 0.8, 72.4, 220.4, 'none', line(1.6, 0.9));
    for (const [a, b] of [[0.05, 0.3], [0.35, 0.6], [0.65, 0.94]]) {
      g.rect(10, a * 222, 54, (b - a) * 222, '#955f47', line(1)); const mx = 37, my = ((a + b) / 2) * 222;
      for (let i = 0; i < 8; i++) { const q = (i * Math.PI) / 4, r = 15; g.path(`M${mx} ${my}Q${mx + Math.cos(q - 0.4) * r} ${my + Math.sin(q - 0.4) * r} ${mx + Math.cos(q) * r * 1.2} ${my + Math.sin(q) * r * 1.2}Q${mx + Math.cos(q + 0.4) * r} ${my + Math.sin(q + 0.4) * r} ${mx} ${my}Z`, '#ecc693', line(0.5, 0.5)); }
    }
    for (const v of [0.325, 0.625]) for (let t = 0.1; t < 1; t += 0.2) g.add(`<circle cx="${74 * t}" cy="${222 * v}" r="3.4" fill="url(#br)" ${line(0.5)}/>`);
    g.add('<circle cx="63" cy="118" r="7" fill="none" stroke="#e3b862" stroke-width="3"/>'); save('door', 74, 222, 5, g.get(), { straight: true });
  }
  // Garden wall, repeats every 440. 112 high.
  {
    const g = make(); g.rect(0, 16, 440, 96, 'url(#lat)');
    for (let y = 0, r = 0; r < 6; y += 18, r++) for (let i = -1; i < 11; i++) g.rect(i * 44 + (r % 2) * 22, 22 + y, 42, 16, ['#d9a084', '#e2ad90', '#cf937a'][(i + r * 2 + 11) % 3 === 0 || i === -1 || i === 10 ? 0 : (i + r) % 3], `rx="3" ${line(0.5, 0.35)}`);
    tiles(g, 0, 440, 0, 24, 2, 34); save('wall', 440, 112, 2, g.get(), { straight: true, tile: true, wash: 0.07 });
  }
  // Brass lamp without flames, 80 x 150. Cups at (11,49) (40,20) (69,49).
  {
    const g = make(), x = 40, y = 146, k = line(0.9); g.add('<g filter="url(#s)">');
    g.path(`M${x - 26} ${y}Q${x - 22} ${y - 11} ${x - 6} ${y - 15}h12Q${x + 22} ${y - 11} ${x + 26} ${y}Z`, 'url(#br)', k); g.rect(x - 4, y - 92, 8, 80, 'url(#br)', k);
    [[30, 9], [52, 7], [74, 9]].forEach(([a, r]) => g.add(`<ellipse cx="${x}" cy="${y - a}" rx="${r}" ry="5" fill="url(#br)" ${k}/>`));
    g.path(`M${x - 32} ${y - 100}Q${x} ${y - 108} ${x + 32} ${y - 100}Q${x + 20} ${y - 86} ${x} ${y - 85}Q${x - 20} ${y - 86} ${x - 32} ${y - 100}Z`, 'url(#br)', k);
    g.path(`M${x - 5} ${y - 102}Q${x - 9} ${y - 118} ${x} ${y - 132}Q${x + 9} ${y - 118} ${x + 5} ${y - 102}Z`, 'url(#br)', k); g.add('</g>'); save('lamp', 80, 150, 4, g.get(), { straight: true });
  }
  // Coconut palm, 260 x 380.
  {
    const g = make(), x = 106, y = 380, h = 258, lean = 26, tx = x + lean, ty = y - h, b = 7;
    g.path(`M${x - b} ${y}Q${x + lean * 0.1 - b} ${y - h * 0.5} ${tx - b * 0.45} ${ty}L${tx + b * 0.45} ${ty}Q${x + lean * 0.1 + b * 1.1} ${y - h * 0.5} ${x + b * 1.2} ${y}Z`, '#b79a7c', line(0.8, 0.5));
    for (let i = 1; i < 16; i++) { const t = i / 16; g.add(`<path d="M${x + lean * t * t - 5} ${y - h * t}q5 3 11 0" stroke="${INK}" stroke-width=".8" fill="none" opacity=".4"/>`); }
    for (const a0 of [-3.2, -2.9, -2.5, -2.05, -1.55, -1.1, -0.65, -0.2, 0.1]) {
      const L = h * (0.38 + R() * 0.07), a = a0 + (R() - 0.5) * 0.15, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.62 + L * 0.34, qx = tx + Math.cos(a) * L * 0.55, qy = ty + Math.sin(a) * L * 0.95 - L * 0.1; let up = '';
      for (let t = 0.06; t <= 1; t += 0.04) { const X = (1 - t) ** 2 * tx + 2 * t * (1 - t) * qx + t * t * ex, Y = (1 - t) ** 2 * ty + 2 * t * (1 - t) * qy + t * t * ey, dx = 2 * (1 - t) * (qx - tx) + 2 * t * (ex - qx), dy = 2 * (1 - t) * (qy - ty) + 2 * t * (ey - qy), n = Math.hypot(dx, dy), l = L * 0.25 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) + 2, ux = dx / n, uy = dy / n; up += `M${X} ${Y}L${X + ux * l * 0.7 - uy * l * 0.25} ${Y + uy * l * 0.7 + l * 0.62}M${X} ${Y}L${X + ux * l * 0.75 + uy * l * 0.5} ${Y + uy * l * 0.75 - ux * l * 0.4 * Math.sign(ux || 1)}`; }
      const c = ['#7fa27a', '#93b387', '#6d9274'][Math.floor(R() * 3)]; g.add(`<path d="${up}" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/><path d="M${tx} ${ty}Q${qx} ${qy} ${ex} ${ey}" stroke="#5f8266" stroke-width="2" fill="none"/>`);
    }
    for (const k of [-1, 0, 1]) g.add(`<circle cx="${tx + k * 6}" cy="${ty + 7}" r="5" fill="#d9a45c" ${line(0.6)}/>`); save('palm', 260, 380, 2.5, g.get());
  }
  // Flowering corner in front, 260 x 230, growing from the lower left.
  {
    const g = make(), x = 40, y = 236;
    for (const [a, l] of [[-112, 0.98], [-84, 1.06], [-28, 0.9], [-56, 1.02]]) g.add(`<g transform="translate(${x} ${y}) rotate(${a})">${cutLeaf(0, 0, bananaLeaf(212 * l, 27, { splits: 4, rib: 3, step: 5 }))}</g>`);
    for (let i = 0; i < 34; i++) { const t = i / 34, bx = 4 + t * 215 + R() * 16, by = 224 - Math.sin((1 - t) * 1.45) * 92 * (0.35 + R() * 0.75); blade(g, bx, by, 20 + R() * 12, -R() * 3.1, ['#8fb086', '#a9c496', '#7da07b'][i % 3], 0.3); }
    for (let i = 0; i < 26; i++) { const t = i / 26, bx = 8 + t * 205 + R() * 14, by = 218 - Math.sin((1 - t) * 1.45) * 96 * (0.3 + R() * 0.75); blossom(g, bx, by, 9 + R() * 6, i % 3 ? '#f2b3b5' : '#fffaf0', i % 3 ? '#b9545f' : '#e9b64f'); }
    save('leaves', 260, 230, 2.5, g.get());
  }
  // Far garden: soft hills and round trees, 1440 x 260, above the wall.
  {
    const g = make(); g.path('M0 110C180 40 330 60 520 105S860 170 1050 105S1330 50 1440 95V260H0Z', '#c9d6cb'); g.path('M0 165C140 120 300 185 470 175S800 115 980 155S1290 205 1440 150V260H0Z', '#b3c6b1');
    for (let i = 0; i < 46; i++) { const x = R() * 1460 - 10, r = 20 + R() * 26, y = 232 - R() * 26; g.add(`<ellipse cx="${x}" cy="${y}" rx="${r * 1.15}" ry="${r}" fill="${['#9fb99a', '#b4c9a4', '#8fac91', '#e7c0b8'][Math.floor(R() * 3.4)]}" stroke="#64836a" stroke-width=".8" stroke-opacity=".4"/>`); }
    save('hills', 1440, 260, 1.2, g.get(), { wash: 0.13, radius: 7 });
  }
  // Washes for sky and water, and the ragged edge of a wash over paper.
  save('sky', 700, 900, 1.6, `<linearGradient id="k" x2="0" y2="1"><stop stop-color="#cfe0e5"/><stop offset=".45" stop-color="#f1e9dc"/><stop offset="1" stop-color="#fbe0cb"/></linearGradient><rect width="700" height="900" fill="url(#k)"/><filter id="b"><feGaussianBlur stdDeviation="16"/></filter><g fill="#fffaf0" opacity=".85" filter="url(#b)">${Array.from({ length: 13 }, () => `<ellipse cx="${R() * 700}" cy="${40 + R() * 380}" rx="${50 + R() * 90}" ry="${12 + R() * 20}"/>`).join('')}</g>`, { straight: true, wash: 0.035, grain: 0.02, q: 0.75 });
  save('water', 700, 900, 1.6, `<linearGradient id="k" x2="0" y2="1"><stop stop-color="#d3e2e2"/><stop offset=".5" stop-color="#b9d2d3"/><stop offset="1" stop-color="#cbdedd"/></linearGradient><rect width="700" height="900" fill="url(#k)"/><g stroke="#f6fbf7" stroke-width="2.4" fill="none" opacity=".55" stroke-linecap="round">${Array.from({ length: 90 }, () => { const x = R() * 700, y = R() * 900, l = 18 + R() * 50; return `<path d="M${x} ${y}q${l / 2} ${-4 - R() * 4} ${l} 0"/>`; }).join('')}</g>`, { straight: true, wash: 0.07, grain: 0.02, q: 0.75 });
  save('paper', 256, 256, 2, '<rect width="256" height="256" fill="#fbf3e5"/>', { straight: true, wash: 0.008, grain: 0.028, pool: 0, tile: true, q: 0.8 });
  { let d = 'M0 60'; for (let x = 0; x <= 1440; x += 8) d += `L${x} ${24 + 13 * Math.sin((x / 1440) * 6.283 * 3) + 8 * Math.sin((x / 1440) * 6.283 * 11 + 1) + R() * 6}`; save('edge', 1440, 60, 1.2, `<path d="${d}L1440 60Z" fill="#fbf3e5"/>`, { straight: true, raw: true }); }
  // Lotus leaf that carries the date, 400 x 400, and a lotus, 130 x 80.
  {
    const g = make(); let d = ''; for (let i = 0; i <= 60; i++) { const a = -1.32 + (i / 60) * (6.283 - 0.5), r = 188 + Math.sin(i * 1.7) * 3 + R() * 3; d += `${i ? 'L' : 'M'}${200 + Math.cos(a) * r} ${200 + Math.sin(a) * r}`; }
    g.path(d + 'L200 160Z', '#8fb392', `stroke="#56805f" stroke-width="3" stroke-opacity=".7"`); for (let i = 1; i < 17; i++) { const a = -1.32 + (i / 17) * 5.78; g.add(`<path d="M200 178L${200 + Math.cos(a) * 176} ${200 + Math.sin(a) * 176}" stroke="#d6e6c6" stroke-width="2" opacity=".45"/>`); }
    save('pad', 400, 400, 2.5, g.get(), { wash: 0.18 });
  }
  { const g = make(); lotus(g, 65, 72, 1.12); save('lotus', 130, 80, 4, g.get()); }
  // The letter, 300 x 350: lining, pocket and flap. Then the wax seal, 100 x 100.
  {
    let rays = ''; for (let i = 0; i < 24; i++) rays += `<ellipse cx="150" cy="60" rx="15" ry="58" transform="rotate(${i * 15} 150 130)"/><ellipse cx="150" cy="94" rx="8" ry="30" transform="rotate(${i * 15 + 7} 150 130)"/>`;
    save('letter-back', 300, 350, 3, `<rect width="300" height="350" fill="#8c2f3c"/><g fill="none" stroke="#e0b566" stroke-width="1.1" opacity=".8">${rays}<circle cx="150" cy="130" r="128"/><circle cx="150" cy="130" r="24"/></g>`, { straight: true, q: 0.72 });
    const band = y => `<rect x="0" y="${y}" width="300" height="22" fill="#dcae55"/><rect x="0" y="${y + 3}" width="300" height="2" fill="#fbeac0"/><rect x="0" y="${y + 17}" width="300" height="2" fill="#a8742c"/>${Array.from({ length: 25 }, (_, i) => `<path d="M${i * 12 + 6} ${y + 6}l5 5-5 5-5-5Z" fill="#8c2f3c"/>`).join('')}`;
    // Ribbons of leaf between parallel veins; (dx, dy) is the way the veins run.
    const veins = (x0, x1, y0, dx, dy, step = 6) => { let o = ''; for (let x = x0; x < x1; x += step) o += `<path d="M${x} ${y0}q${dx * 0.62} ${dy * 0.38} ${dx} ${dy}h${step + 0.8}q${-dx * 0.38} ${-dy * 0.62} ${-dx} ${-dy}Z" fill="${GREENS[Math.floor(R() * 5)]}"/><path d="M${x} ${y0}q${dx * 0.62} ${dy * 0.38} ${dx} ${dy}" fill="none" stroke="#dcebb6" stroke-width=".6" opacity=".45"/>`; return o; };
    const leafy = { straight: true, wash: 0.1, pool: 0.4 };
    save('letter-front', 300, 350, 3, `<clipPath id="fl"><path d="M0 0L150 196V350H0Z"/></clipPath><clipPath id="fr"><path d="M300 0L150 196V350H300Z"/></clipPath><clipPath id="fb"><path d="M0 350V338L150 176L300 338V350Z"/></clipPath>
      <g clip-path="url(#fl)">${veins(-420, 160, -10, 400, 380)}</g><g clip-path="url(#fr)"><g transform="translate(300) scale(-1 1)">${veins(-420, 160, -10, 400, 380)}</g></g>
      <path d="M0 338L150 176L300 338" fill="none" stroke="#2f5a38" stroke-width="7" opacity=".25"/><g clip-path="url(#fb)">${veins(0, 300, 170, 0, 190)}</g><path d="M0 338L150 176L300 338" fill="none" stroke="#dfe9ae" stroke-width="1.6"/>
      <path d="M0 0L150 196L300 0" fill="none" stroke="#dfe9ae" stroke-width="3.4"/>${band(314)}`, leafy);
    const flapVeins = `<g>${veins(-160, 150, 210, 150, -215)}</g><g transform="translate(300) scale(-1 1)">${veins(-160, 150, 210, 150, -215)}</g>`;
    const flap = (inside) => `<clipPath id="fp"><path d="M0 0H300L150 202Z"/></clipPath><clipPath id="fpl"><rect width="150" height="204"/></clipPath><clipPath id="fpr"><rect x="150" width="150" height="204"/></clipPath><g clip-path="url(#fp)"><g clip-path="url(#fpl)">${veins(-160, 160, 210, 150, -215)}</g><g clip-path="url(#fpr)"><g transform="translate(300) scale(-1 1)">${veins(-160, 160, 210, 150, -215)}</g></g>${inside ? '<rect width="300" height="204" fill="#d9e6b4" opacity=".55"/>' : ''}</g><path d="M146.500 0h7L150.600 202h-1.200Z" fill="#dfe9ae" stroke="#5c8450" stroke-width=".7"/><path d="M1 1H299L150 201Z" fill="none" stroke="${inside ? '#6f9a5e' : '#dfe9ae'}" stroke-width="2.4"/>`;
    save('letter-flap', 300, 204, 3, flap(false), leafy);
    save('letter-flap-in', 300, 204, 3, flap(true), leafy);
    // Turmeric thread that ties the parcel.
    const twist = (n, dx, dy) => Array.from({ length: n }, (_, i) => `<path d="M${i * dx} ${i * dy}l${dx ? 5 : 6} ${dx ? 6 : 5}" stroke="#b9780f" stroke-width="1.3" opacity=".7"/>`).join('');
    save('thread-h', 300, 6, 4, `<rect width="300" height="6" rx="2" fill="#f2b92f"/><rect y="1" width="300" height="1.4" fill="#fde28a"/>${twist(60, 5, 0)}`, { straight: true, wash: 0.04, pool: 0.3 });
    save('thread-v', 6, 350, 4, `<rect width="6" height="350" rx="2" fill="#f2b92f"/><rect x="1" width="1.4" height="350" fill="#fde28a"/>${twist(70, 0, 5)}`, { straight: true, wash: 0.04, pool: 0.3 });
    let d = ''; for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.283, r = 44 + Math.sin(i * 1.31) * 2 + Math.sin(i * 0.52) * 2; d += `${i ? 'L' : 'M'}${50 + Math.cos(a) * r} ${50 + Math.sin(a) * r}`; }
    save('seal', 100, 100, 5, `<radialGradient id="wx" cx=".38" cy=".3"><stop stop-color="#c8505c"/><stop offset=".55" stop-color="#9c2f3f"/><stop offset="1" stop-color="#74202e"/></radialGradient><g filter="url(#s)"><path d="${d}Z" fill="url(#wx)" stroke="#6a1c29" stroke-width="1" stroke-linejoin="round"/></g><circle cx="50" cy="50" r="33" fill="none" stroke="#6a1c29" stroke-width="2.4" opacity=".7"/><circle cx="50" cy="51" r="33" fill="none" stroke="#dd8188" stroke-width="1" opacity=".7"/><g transform="translate(29.5 17) scale(.42)" fill="#f0cf87" stroke="#7b3a22" stroke-width="1.4"><path d="M24 146Q28 135 44 131h12Q72 135 76 146Z"/><rect x="46" y="60" width="8" height="74"/><ellipse cx="50" cy="116" rx="10" ry="5"/><ellipse cx="50" cy="94" rx="8" ry="5"/><ellipse cx="50" cy="74" rx="10" ry="5"/><path d="M14 46Q50 38 86 46Q72 62 50 63Q28 62 14 46Z"/><path d="M50 8Q61 26 50 42Q39 26 50 8ZM16 18Q23 31 16 42Q9 31 16 18ZM84 18Q91 31 84 42Q77 31 84 18Z"/></g>`, { straight: true, wash: 0.08 });
  }
  // The leaf laid out for the ceremonies: lying for wide screens and under the photograph, standing for phones.
  save('leaf-lying', 1200, 260, 1.5, `<g transform="translate(14 130)">${cutLeaf(0, 0, bananaLeaf(1172, 118, { splits: 9, rib: 7, step: 9 }))}</g>`, { q: 0.78, wash: 0.16 });
  save('leaf-standing', 170, 900, 2, `<g transform="translate(85 10) rotate(90)">${cutLeaf(0, 0, bananaLeaf(880, 78, { splits: 9, rib: 5, step: 7 }))}</g>`, { q: 0.78, wash: 0.16 });
  // Four brass plates, 200 x 200, one for each ceremony.
  {
    const k = line(1, 0.6), gold = 'url(#br)';
    const plate = (name, draw) => { const g = make(); g.add(`<g filter="url(#s)"><circle cx="100" cy="100" r="91" fill="${gold}" ${line(1.2)}/></g><circle cx="100" cy="100" r="80" fill="#fff6e2" stroke="#b98a3c" stroke-width="2"/><circle cx="100" cy="100" r="85.500" fill="none" stroke="#a8742c" stroke-width="2.4" stroke-dasharray=".1 7.460" stroke-linecap="round"/>`); draw(g); save(name, 200, 200, 2, g.get(), { wash: 0.1 }); };
    plate('plate-nadaswaram', g => {
      g.add('<g transform="translate(70 128)">'); g.path('M-30 -16Q0 -34 30 -16V16Q0 34 -30 16Z', '#a05a3c', k); g.add(`<ellipse cx="-30" cy="0" rx="8" ry="17" fill="#f6e6c9" ${k}/><ellipse cx="30" cy="0" rx="8" ry="17" fill="#f6e6c9" ${k}/>`); for (let i = -20; i <= 20; i += 10) g.add(`<path d="M${i} ${-23 + Math.abs(i) * 0.2}L${i + 5} 24" stroke="#f0cf87" stroke-width="1.6"/>`); g.add('</g>');
      g.add('<g transform="translate(58 44) rotate(44)">'); g.path('M0 -4L92 -9V9L0 4Z', '#5e3527', k); g.path('M92 -10Q112 -13 126 -25V25Q112 13 92 10Z', gold, k); g.add(`<ellipse cx="126" cy="0" rx="6" ry="25" fill="#c98f3c" ${k}/>`); g.path('M-16 -2h16v4h-16Z', '#f6e6c9', k); for (let i = 0; i < 7; i++) g.add(`<circle cx="${18 + i * 10}" cy="0" r="2" fill="#f0cf87"/>`); for (const x of [2, 86]) g.rect(x, -10, 5, 20, gold, k); g.add('</g>');
    });
    plate('plate-thali', g => {
      g.add('<path d="M52 44Q56 118 100 124Q144 118 148 44" fill="none" stroke="#e0a21d" stroke-width="7" stroke-linecap="round"/><path d="M52 44Q56 118 100 124Q144 118 148 44" fill="none" stroke="#fbdc80" stroke-width="2" stroke-dasharray="4 4"/>');
      for (const x of [74, 86, 114, 126]) g.add(`<circle cx="${x}" cy="${x === 74 || x === 126 ? 112 : 120}" r="5.500" fill="#b8323f" ${k}/>`);
      g.path('M100 120C84 128 78 146 84 158Q92 168 100 172Q108 168 116 158C122 146 116 128 100 120Z', gold, line(1.4)); g.path('M100 132Q92 142 96 154Q100 158 104 154Q108 142 100 132Z', '#c98f3c', k); g.add(`<circle cx="100" cy="120" r="5" fill="${gold}" ${k}/>`); for (const [x, y] of [[84, 64], [100, 50], [116, 64], [100, 78]]) blossom(g, x, y, 12);
    });
    plate('plate-garland', g => {
      for (let i = 0; i < 64; i++) { const a = -1.2 + (i / 63) * 5.54, x = 100 + Math.cos(a) * 45, y = 90 + Math.sin(a) * 45 * 1.06; blade(g, x, y, 15 + R() * 5, a + (R() - 0.5) * 1.6 + (i % 2 ? 0 : 3.1), ['#5f945c', '#7fae6b', '#4d8250'][i % 3], 0.34); }
      for (let i = 0; i < 16; i++) { const a = -1.2 + (i / 15) * 5.54; blossom(g, 100 + Math.cos(a) * 45, 90 + Math.sin(a) * 48, 11, i % 4 === 2 ? '#d9505a' : '#fffaf0'); }
      for (let i = 0; i < 4; i++) blossom(g, 100, 142 + i * 9, 13 - i, i % 2 ? '#d9505a' : '#f3a63a', '#b5651d');
    });
    plate('plate-sadhya', g => {
      g.add(`<g transform="translate(26 104) rotate(-6)">${cutLeaf(0, 0, bananaLeaf(150, 45, { splits: 3, rib: 2.4, step: 5 }))}</g>`);
      g.path('M66 118Q70 96 92 94Q114 96 118 118Q92 128 66 118Z', '#fffdf6', k); g.path('M80 101Q92 92 104 101Q98 108 92 106Q86 109 80 101Z', '#e9a93a', line(0.6));
      [[54, 84, '#e0782f'], [72, 77, '#f0c64a'], [90, 74, '#b5483a'], [108, 73, '#8fae4e'], [126, 75, '#fff3d6'], [143, 81, '#a4532f']].forEach(([x, y, c]) => g.add(`<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="${c}" ${line(0.7)}/>`));
      g.add(`<circle cx="140" cy="110" r="15" fill="#f6d58a" ${k}/>`); for (let i = 0; i < 7; i++) g.add(`<circle cx="${132 + R() * 16}" cy="${102 + R() * 16}" r="1.800" fill="#d79a3e"/>`); g.path('M42 118Q50 134 70 134Q74 134 73 130Q56 128 48 114Q42 112 42 118Z', '#f3c945', k);
    });
  }
  const b64 = async blob => { const u = new Uint8Array(await blob.arrayBuffer()); let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(t); };
  const files = [];
  for (const s of list) {
    const im = new Image(); im.src = URL.createObjectURL(new Blob([s.svg], { type: 'image/svg+xml' })); await im.decode();
    const w = Math.round(s.w * s.scale), h = Math.round(s.h * s.scale), c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0, w, h); if (!s.opt.raw) window.paint(x, w, h, s.opt);
    files.push([s.name, await b64(await c.convertToBlob({ type: 'image/webp', quality: s.opt.q ?? 0.84 }))]);
  }
  return files;
});
for (const [name, data] of drawn) writeFileSync(`${out}${name}.webp`, Buffer.from(data, 'base64'));
await browser.close();
