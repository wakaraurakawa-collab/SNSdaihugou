// 最初の1枚を出す前の画面を撮る： node test/scenarios/first.cjs 390x844
const { chromium } = require('playwright-core');
const path = require('path');
const { OUT, BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  for (const [i, ms] of [[1, 300], [2, 2500], [3, 6000]]) {
    await page.waitForTimeout(ms);
    await page.screenshot({ path: path.join(OUT, `first-${i}-${w}x${h}.png`) });
  }
  console.log(JSON.stringify(await page.evaluate(() => ({ desk: document.getElementById('desk').getBoundingClientRect().toJSON(), wins: [...document.querySelectorAll('.rwin')].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; }), feed: (() => { const r = document.getElementById('feed').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; })(), topbar: document.getElementById('topbar').getBoundingClientRect().bottom }))));
  console.log('errors:', errors.length, errors);
  await browser.close();
})();
