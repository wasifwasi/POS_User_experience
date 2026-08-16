import { chromium } from 'playwright-core';
const [url, sel, w='390'] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: Number(w), height: 900 } });
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
console.log(await p.evaluate((sel) => [...document.querySelectorAll(sel)].map((e) => { const r = e.getBoundingClientRect(); return `${e.className} x=${r.x|0} y=${r.y|0} w=${r.width|0} h=${r.height|0} style=${e.getAttribute('style')}`; }), sel));
await b.close();
