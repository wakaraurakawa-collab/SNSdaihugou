// 箱の流れが変わった月のニュース記事を撮る： node test/scenarios/news.cjs 1280x800 [時期]
const { chromium } = require('playwright-core');
const path = require('path');
const { OUT, BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const [w, h] = (process.argv[2] || '1280x800').split('x').map(Number);
  const eras = process.argv[3] ? [process.argv[3]] : ['rivals', 'oligarchy', 'peace', 'revolution', 'plague'];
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
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 120000 });
  for (const era of eras) {
    await page.evaluate(k => { window.__dyn.dyn.era.key = k; window.__newsDone = false; window.__dyn.newsFlash(k).then(() => { window.__newsDone = true; }); }, era);
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, `news-${era}-${w}x${h}.png`) });
    await page.click('#news');
    await page.waitForFunction(() => window.__newsDone, null, { timeout: 5000 });
  }
  console.log('errors:', errors.length, errors);
  await browser.close();
})();
