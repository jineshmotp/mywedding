// Draws the places: node render.mjs <three package folder> <out folder> <jobs.json text>
// A job: { name, scene, passes, scale, crop, loop, frames, still, type }. Without frames it saves one picture (<name>.png) at the time `still`; with frames, <name>/0000.png and on, beginning at `still`.
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core');
const [three, out, text] = process.argv.slice(2), here = process.env.PLACES ?? new URL('.', import.meta.url).pathname;
const page0 = `<!doctype html><link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/three/build/three.module.js"}}</script><script type="module" src="/places.js"></script>`;
const server = createServer((q, r) => { try { const u = q.url; r.setHeader('content-type', u === '/' ? 'text/html' : 'text/javascript'); r.end(u === '/' ? page0 : readFileSync(u.startsWith('/three/') ? three + u.slice(6) : here + u)); } catch { r.statusCode = 404; r.end(); } }).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
for (const { name, scene = name, frames, still = 0, type = 'png', from = 0, to = frames, ...opts } of JSON.parse(text)) {
  const page = await browser.newPage(); page.setDefaultTimeout(0); let lost = false; page.on('console', m => m.text().includes('CONTEXT_LOST') && (lost = true)); page.on('console', m => ['error', 'warning'].includes(m.type()) && console.log(m.text().slice(0, 900))); page.on('pageerror', e => console.log(String(e.stack).slice(0, 600)));
  await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.ready, null, { timeout: 30000 });
  const t0 = Date.now(); await page.evaluate(a => window.set(...a), [scene, opts]); const t1 = Date.now();
  const save = async (t, file) => { const data = await page.evaluate(a => window.shot(...a), [t, `image/${type}`, 0.96]); if (lost) throw new Error(`${name}: the graphics card gave up; run fewer jobs at once`); writeFileSync(file, Buffer.from(data.split(',')[1], 'base64')); };
  if (frames) { mkdirSync(`${out}/${name}`, { recursive: true }); for (let i = from; i < to; i++) await save((i / frames + still) % 1, `${out}/${name}/${String(i).padStart(4, '0')}.${type}`); } else await save(still, `${out}/${name}.${type}`);
  console.log(name, 'built', ((t1 - t0) / 1000).toFixed(1), 'drawn', ((Date.now() - t1) / 1000).toFixed(1)); await page.close();
}
await browser.close(); server.close();
