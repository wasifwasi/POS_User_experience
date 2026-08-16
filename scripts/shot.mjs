import { chromium } from 'playwright-core';
const [url, out, w = '1440', h = '900', full = '0'] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: Number(w), height: Number(h) } });
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
await p.screenshot({ path: out, fullPage: full === '1' }); await b.close();
