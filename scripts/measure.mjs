import { chromium } from 'playwright-core';
const url = process.argv[2]; const w = Number(process.argv[3] || 390);
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: w, height: 900 } });
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
const r = await p.evaluate(() => {
  const out = []; const vw = document.documentElement.clientWidth;
  document.querySelectorAll('body *').forEach((el) => { const r = el.getBoundingClientRect(); if (r.right > vw + 1 && r.width < 5000) out.push(`${el.tagName}.${(el.className && el.className.baseVal === undefined ? el.className : '').toString().split(' ').slice(0,2).join('.')} w=${Math.round(r.width)} right=${Math.round(r.right)}`); });
  return { vw, sw: document.documentElement.scrollWidth, out: out.slice(0, 25) };
});
console.log(JSON.stringify(r, null, 1)); await b.close();
