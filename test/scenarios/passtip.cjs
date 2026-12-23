// パスのあいだの投げ銭カードを撮る： node test/scenarios/passtip.cjs 390x844
const { chromium } = require('playwright-core');
const path = require('path');
const { OUT, BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.evaluate(() => { window.__autoHuman = true; });
  await page.click('#btnFound');
  await page.waitForFunction(() => { const c = document.getElementById('tipCard'); return window.__dyn.After.on && window.__dyn.After.kind === 'pass' && c && !c.hidden; }, null, { timeout: 100000 });
  await page.screenshot({ path: path.join(OUT, `passtip-1-${w}x${h}.png`) });
  console.log('card:', await page.evaluate(() => document.getElementById('tipCard').textContent));
  // 投げ銭のカードが出ているところへDMが届く：DMは下（自分の欄のすぐ上）、投げ銭のカードはその上
  await page.evaluate(() => { const D = window.__dyn; D.pushNote(D.makeNote('tanto', { text: '印は1つではありません。光っているものをまとめてどうぞ。' })); });
  await page.evaluate(() => { const D = window.__dyn; D.pushNote(D.makeNote('collab')); D.pushNote(D.makeNote('peak', { text: '今月は1位を守ってください。数字は見ています。' })); });
  await page.waitForTimeout(900);
  console.log('stack (上から):', await page.evaluate(() => { const items = [...document.querySelectorAll('#notes .note:not(.out)')].map(n => [n.getBoundingClientRect().top, n.querySelector('.nt-mini b').textContent]); const t = document.getElementById('tipCard'); items.push([t.getBoundingClientRect().top, '《投げ銭》']); return items.sort((a, b) => a[0] - b[0]).map(x => x[1]).join(' → '); }));
  console.log('order:', await page.evaluate(() => { const r = e => Math.round(e.getBoundingClientRect().top), b = e => Math.round(e.getBoundingClientRect().bottom); const t = document.getElementById('tipCard'), n = document.querySelector('#notes .note'), d = document.getElementById('dock'); return JSON.stringify({ tip: [r(t), b(t)], note: [r(n), b(n)], dockTop: r(d) }); }));
  await page.screenshot({ path: path.join(OUT, `passtip-dm-${w}x${h}.png`) });
  await page.click('#tipCard .tc-btn');
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, `passtip-2-${w}x${h}.png`) });
  console.log('thanked:', await page.evaluate(() => window.__dyn.After.thanked));
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  await page.waitForTimeout(200);
  console.log('hidden at my turn:', await page.evaluate(() => document.getElementById('tipCard').hidden && !window.__dyn.After.on));
  console.log('errors:', errors.length, errors);
  await browser.close();
})();
