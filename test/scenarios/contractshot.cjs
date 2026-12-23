// 契約更新の書類を、縦に長い画面で1枚に撮る： node test/scenarios/contractshot.cjs
const { chromium } = require('playwright-core');
const path = require('path');
const { OUT, BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 390, height: 1500 }, deviceScaleFactor: 2 });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  await page.evaluate(() => {
    const d = window.__dyn, s = d.state(), me = s.houses.find(x => x.isPlayer);
    for (let g = 1; g <= 12; g++) me.history.push({ gen: g, title: g % 4 === 0 ? '大富豪' : g === 7 ? '大貧民' : '平民', delta: 1, power: 10, pos: g % 4 === 0 ? 0 : g === 7 ? 3 : 1, n: 4, fol: 1000 * g });
    me.followers = 128400; me.maxPower = 14;
    d.showContract({ gen: 12, rows: [] });
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, 'contract-doc-1.png') });
  await page.click('#conDoc .sh-plan[data-v="1"]');
  await page.click('#conDoc .rp-mystamp');
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, 'contract-doc-2.png') });
  console.log('errors:', errors.length);
  await browser.close();
})();
