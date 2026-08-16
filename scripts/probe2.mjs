import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 900 } });
await p.goto("http://localhost:3210/en/tour/staff/#s=4", { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
console.log(await p.evaluate(() => { const g = getComputedStyle(document.querySelector('.tour-body')); return [g.gridTemplateRows, g.gridTemplateColumns, g.rowGap, getComputedStyle(document.querySelector('.tour-chapters')).display]; }));
await b.close();
