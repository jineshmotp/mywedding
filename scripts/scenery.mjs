// Saves the drawings of scripts/scenery.html as PNG files: node scripts/scenery.mjs <folder> [names…]
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const [out, ...names] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await page.goto(new URL('scenery.html', import.meta.url).href);
for (const name of names.length ? names : await page.evaluate(() => Object.keys(window.art))) {
  const url = await page.evaluate(n => window.art[n]().toDataURL('image/png'), name);
  writeFileSync(`${out}/${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
}
await browser.close();
