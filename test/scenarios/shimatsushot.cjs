// 始末書を、縦に長い画面で1枚に撮る（記入後・受領後）： node test/scenarios/shimatsushot.cjs
const { chromium } = require('playwright-core');
const path = require('path');
const { OUT, BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 390, height: 1700 }, deviceScaleFactor: 2 });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  await page.evaluate(() => {
    const d = window.__dyn;
    d.MonthStats.foul = { day: 23, clock: 21 * 60 + 4, title: '初めての耐久配信、ゴールまでやります！' };
    const hs = d.state().houses, me = hs.find(x => x.isPlayer);
    const rows = hs.map((x, i) => ({ id: x.id, pos: x === me ? hs.length - 1 : i, before: 10, after: x === me ? 8 : 11, fol: { before: 6200, after: x === me ? 5900 : 7000 } }));
    d.showShimatsu({ gen: d.state().gen, rows });
  });
  await page.waitForFunction(() => !document.getElementById('shimatsu').hidden, null, { timeout: 10000 });
  await page.waitForTimeout(500);
  await page.locator('#shimDoc .sh-plan').nth(1).click();
  await page.click('#shimDoc .rp-mystamp');
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, 'shimatsu-doc-1.png') });
  await page.click('#btnShimatsu');
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(OUT, 'shimatsu-doc-2.png') });
  console.log('errors:', errors.length, errors.slice(0, 2));
  await browser.close();
})();
