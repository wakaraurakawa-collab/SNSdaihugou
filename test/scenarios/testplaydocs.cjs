const { chromium } = require('playwright-core');
const { BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  await page.evaluate(() => { const d = window.__dyn; d.testSet(true); const s = d.state(), me = s.houses.find(x => x.isPlayer);
    window.__r = {};
    d.showContract({ gen: 12, rows: [] }).then(v => { window.__r.contract = v; d.MonthStats.foul = { day: 3, clock: 1264, title: 'x' }; return d.showShimatsu({ gen: 1, rows: [] }); }).then(() => { window.__r.shimatsu = true; return d.newsFlash(d.newsGraduation({ gen: 1 })); }).then(() => { window.__r.news = true; }); });
  const t0 = Date.now();
  await page.waitForFunction(() => window.__r.news, null, { timeout: 60000 });
  console.log('放置だけで 契約更新→始末書→記事 が進んだ:', JSON.stringify(await page.evaluate(() => window.__r)), ((Date.now() - t0) / 1000).toFixed(0) + '秒', 'errors:', errors.length);
  await browser.close();
})();
