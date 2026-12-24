// Draws the three SAMPLE engagement pictures. Replace them with the couple's own photographs.
// npm i --no-save playwright-core, then node scripts/draw-engagement-samples.mjs
import { chromium } from 'playwright-core';
import { paint } from './paint.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const pub = new URL('../public/', import.meta.url).pathname;
const uri = f => `data:image/webp;base64,${readFileSync(pub + f).toString('base64')}`;
const browser = await chromium.launch({ channel: 'chrome' });
const pic = { garland: uri('images/garland.webp'), hang: uri('../scripts/garland-hanging.webp'), lamp: uri('scene/lamp.webp') };

let seed = 91;
const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const defs = `<defs><radialGradient id="plate"><stop offset=".5" stop-color="#f3cd72"/><stop offset=".8" stop-color="#d99a35"/><stop offset=".86" stop-color="#fff0b8"/><stop offset=".93" stop-color="#c07f22"/><stop offset="1" stop-color="#8a5210"/></radialGradient>
<linearGradient id="gold" x2="1" y2="1"><stop stop-color="#fff3bd"/><stop offset=".35" stop-color="#e9ae37"/><stop offset=".6" stop-color="#fff0b0"/><stop offset="1" stop-color="#a86a12"/></linearGradient>
<radialGradient id="mg"><stop stop-color="#ffd23f"/><stop offset=".6" stop-color="#ff9d17"/><stop offset="1" stop-color="#dd6a06"/></radialGradient><radialGradient id="glow"><stop stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb14a" stop-opacity="0"/></radialGradient>
<linearGradient id="wood" x2="1" y2="0"><stop stop-color="#6e3320"/><stop offset=".5" stop-color="#96502f"/><stop offset="1" stop-color="#6a2f1d"/></linearGradient>
<filter id="s" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="9" stdDeviation="9" flood-color="#2a0a14" flood-opacity=".5"/></filter></defs>`;
const marigold = (x, y, r) => { let o = `<g filter="url(#s)"><circle cx="${x}" cy="${y}" r="${r}" fill="#dd6a06"/>`; for (let k = 0; k < 5; k++) { const q = r * (1 - k * 0.19), n = 18 - k * 3; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + k * 0.3; o += `<ellipse cx="${x + Math.cos(a) * q * 0.76}" cy="${y + Math.sin(a) * q * 0.76}" rx="${q * 0.24}" ry="${q * 0.2}" transform="rotate(${(a * 180) / Math.PI} ${x + Math.cos(a) * q * 0.76} ${y + Math.sin(a) * q * 0.76})" fill="hsl(${30 + k * 4} 97% ${46 + k * 4}%)"/>`; } } return o + '</g>'; };
const jasmine = (x, y, r, a = R() * 72) => { let o = `<g filter="url(#s)" transform="rotate(${a} ${x} ${y})">`; for (let i = 0; i < 6; i++) o += `<ellipse cx="${x}" cy="${y - r * 0.6}" rx="${r * 0.26}" ry="${r * 0.52}" fill="#fffdf2" transform="rotate(${i * 60} ${x} ${y})"/>`; return o + `<circle cx="${x}" cy="${y}" r="${r * 0.16}" fill="#dfe6a0"/></g>`; };
const betel = (x, y, s, a, c) => `<g filter="url(#s)" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0C-70-20-90-100-40-130C-20-142-4-132 0-118C4-132 20-142 40-130C90-100 70-20 0 0Z" transform="rotate(180) translate(0 0)" fill="${c}"/><path d="M0 118V0M0 100Q-30 80-52 60M0 100Q30 80 52 60M0 66Q-26 48-44 30M0 66Q26 48 44 30" stroke="#a9d67c" stroke-width="3" fill="none" opacity=".75"/></g>`;
const petals = (w, h, n) => Array.from({ length: n }, () => { const x = R() * w, y = R() * h; return `<ellipse cx="${x}" cy="${y}" rx="${9 + R() * 7}" ry="7" transform="rotate(${R() * 180} ${x} ${y})" fill="${R() > 0.5 ? '#fff6ea' : '#ff8fa5'}" opacity=".92"/>`; }).join('');

const rings = (() => {
  let o = `<rect width="1200" height="896" fill="#8c1f45"/>`;
  for (let i = -8; i < 22; i++) o += `<path d="M${i * 90} 0Q${i * 90 + 170} 450 ${i * 90 - 40} 896" stroke="${i % 2 ? '#a82c57' : '#751638'}" stroke-width="42" fill="none" opacity=".55"/>`;
  o += petals(1200, 896, 46) + `<circle cx="600" cy="448" r="360" fill="url(#plate)" filter="url(#s)"/><circle cx="600" cy="448" r="272" fill="#e8b552"/>`;
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; o += i % 2 ? marigold(600 + Math.cos(a) * 262, 448 + Math.sin(a) * 262, 44) : jasmine(600 + Math.cos(a) * 262, 448 + Math.sin(a) * 262, 50); }
  const ring = (x, y, r, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="url(#gold)" stroke-width="${w}"/><circle cx="${x}" cy="${y}" r="${r + w / 2 - 2}" fill="none" stroke="#8f570c" stroke-width="3" opacity=".6"/><circle cx="${x}" cy="${y}" r="${r - w / 2 + 2}" fill="none" stroke="#8f570c" stroke-width="3" opacity=".6"/>`;
  o += `<g filter="url(#s)">${ring(545, 468, 92, 26)}</g><g filter="url(#s)">${ring(662, 460, 74, 20)}<path d="M662 334l34 26-34 42-34-42Z" fill="#eafcff" stroke="#b9dfe8" stroke-width="4"/><path d="M628 360h68M662 334l-12 26 12 42 12-42Z" stroke="#9fcfdc" stroke-width="3" fill="none"/></g><path d="M545 376A92 92 0 0 1 632 436" stroke="url(#gold)" stroke-width="26" fill="none"/>`;
  return { name: 'engagement_1', w: 1200, h: 896, o };
})();
const swing = (() => {
  let o = `<defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="#33205f"/><stop offset=".7" stop-color="#a34675"/><stop offset="1" stop-color="#f39a6b"/></linearGradient></defs><rect width="896" height="1200" fill="url(#bg)"/><rect y="960" width="896" height="240" fill="#8e2f26"/><rect y="960" width="896" height="14" fill="#c4574a"/>`;
  for (let i = 0; i < 9; i++) o += `<image href="${pic.hang}" x="${i * 100 - 2}" y="${-500 + (Math.abs(i - 4) % 5) * 95}" width="96" height="845"/>`;
  o += `<image href="${pic.garland}" x="-40" y="-10" width="1056" height="120"/><circle cx="448" cy="700" r="380" fill="url(#glow)" opacity=".55"/>`;
  o += `<g filter="url(#s)"><path d="M232 0V790M664 0V790" stroke="url(#gold)" stroke-width="13" stroke-dasharray="24 6"/><rect x="206" y="560" width="484" height="120" rx="20" fill="url(#wood)"/><rect x="232" y="582" width="432" height="76" rx="10" fill="#4a1d16"/>${[300, 374, 448, 522, 596].map(x => `<path d="M${x} 592l22 28-22 28-22-28Z" fill="#d9964f"/>`).join('')}<rect x="180" y="780" width="536" height="46" rx="12" fill="url(#wood)"/><rect x="214" y="736" width="468" height="50" rx="22" fill="#d81e5b"/><rect x="214" y="768" width="468" height="12" fill="#ffd23f"/><rect x="236" y="654" width="150" height="100" rx="26" fill="#f2b705"/><rect x="510" y="654" width="150" height="100" rx="26" fill="#f2b705"/></g>`;
  for (let i = 0; i < 12; i++) o += marigold(200 + i * 45, 836 + (i % 2) * 14, 28);
  o += `<image href="${pic.lamp}" x="24" y="800" width="170" height="319"/><image href="${pic.lamp}" x="702" y="800" width="170" height="319"/>`;
  for (const lx of [24, 702]) for (const [fx, fy] of [[11, 45], [69, 45], [40, 15]]) { const x = lx + fx * 2.125, y = 800 + fy * 2.125; o += `<circle cx="${x}" cy="${y - 14}" r="70" fill="url(#glow)"/><path d="M${x} ${y - 44}Q${x + 16} ${y - 14} ${x} ${y}Q${x - 16} ${y - 14} ${x} ${y - 44}Z" fill="#fff3bd"/>`; }
  o += `<g transform="translate(0 990)">${petals(896, 200, 40)}</g>`;
  return { name: 'engagement_2', w: 896, h: 1200, o };
})();
const plate = (() => {
  let o = `<rect width="896" height="1200" fill="#f0c98f"/>`;
  for (let i = 0; i < 26; i++) o += `<rect x="0" y="${i * 48}" width="896" height="46" fill="${['#e6b877', '#edc58a', '#dfae6b'][i % 3]}"/>`;
  o += `<path d="M448 40C860 210 860 990 448 1160C36 990 36 210 448 40Z" fill="#2c7a48" filter="url(#s)"/><path d="M448 60V1140" stroke="#a9d67c" stroke-width="9"/><clipPath id="lf"><path d="M448 40C860 210 860 990 448 1160C36 990 36 210 448 40Z"/></clipPath><g clip-path="url(#lf)">`;
  for (let i = 0; i < 30; i++) o += `<path d="M448 ${130 + i * 33}Q${600} ${100 + i * 33} ${780 - Math.abs(i - 14) * 9} ${70 + i * 34}M448 ${130 + i * 33}Q${296} ${100 + i * 33} ${116 + Math.abs(i - 14) * 9} ${70 + i * 34}" stroke="#5da565" stroke-width="2" fill="none" opacity=".5"/>`;
  o += '</g>';
  o += `<circle cx="448" cy="600" r="330" fill="url(#plate)" filter="url(#s)"/><circle cx="448" cy="600" r="252" fill="#e8b552"/>`;
  [[-62, '#1f6b3a'], [-36, '#2f8a4a'], [-10, '#1f6b3a'], [16, '#2f8a4a'], [42, '#1f6b3a']].forEach(([a, c]) => (o += betel(448, 640, 1.75, a + 190, c)));
  o += `<g filter="url(#s)"><circle cx="448" cy="640" r="98" fill="#7a4a2a"/><circle cx="448" cy="640" r="84" fill="#fffaf0"/><circle cx="448" cy="640" r="58" fill="#e9e2d0"/></g>`;
  for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.3; o += marigold(448 + Math.cos(a) * 205, 610 + Math.sin(a) * 205, 42); }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; o += jasmine(448 + Math.cos(a) * 316, 600 + Math.sin(a) * 316, 40); }
  return { name: 'engagement_3', w: 896, h: 1200, o };
})();
for (const p of [rings, swing, plate]) {
  const page = await browser.newPage({ viewport: { width: p.w, height: p.h } });
  await page.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${p.w}" height="${p.h}">${defs}${p.o}</svg>`);
  await page.waitForTimeout(300);
  const png = (await page.screenshot()).toString('base64');
  await page.addScriptTag({ content: `window.paint = ${paint.toString()}` });
  const webp = await page.evaluate(async d => { const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + d)).blob()); const c = new OffscreenCanvas(im.width, im.height); const x = c.getContext('2d'); x.filter = 'saturate(.72) brightness(1.1) contrast(.9)'; x.drawImage(im, 0, 0); x.filter = 'none'; window.paint(x, im.width, im.height, { wash: 0.12, pool: 0.6 }); const u = new Uint8Array(await (await c.convertToBlob({ type: 'image/webp', quality: 0.82 })).arrayBuffer()); let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(t); }, png);
  writeFileSync(`${pub}images/${p.name}.webp`, Buffer.from(webp, 'base64'));
  await page.close();
}
await browser.close();
