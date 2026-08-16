import { chromium } from 'playwright-core';
const [lang='en', role='owner', from='1', to='12', out='sheet.png'] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1500, height: 820 } });
const shots = [];
for (let i = Number(from); i <= Number(to); i++) {
  await p.goto(`http://localhost:3210/${lang}/tour/${role}/#s=${i}`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(700);
  shots.push(await p.screenshot({ clip: { x: 240, y: 60, width: 900, height: 620 } }));
}
await b.close();
// stitch with a tiny HTML page rendered by chrome
const b2 = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p2 = await b2.newPage({ viewport: { width: 1800, height: 100 } });
const imgs = shots.map((s, i) => `<div style="position:relative"><img src="data:image/png;base64,${s.toString('base64')}" style="width:600px;display:block"><b style="position:absolute;top:4px;left:4px;background:#000;color:#fff;padding:2px 6px;font:12px sans-serif">${Number(from)+i}</b></div>`).join('');
await p2.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(3,600px);gap:4px;background:#333">${imgs}</body>`);
await p2.screenshot({ path: out, fullPage: true }); await b2.close();
