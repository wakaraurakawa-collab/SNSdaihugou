// 手札の絵（札の表）を並べて撮る： node test/scenarios/cardface.cjs
const { chromium } = require('playwright-core');
const path = require('path');
const { OUT, BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.evaluate(() => { window.__autoHuman = true; });
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const D = window.__dyn, me = D.state().houses.find(h => h.isPlayer);
    const box = document.createElement('div');
    box.id = 'faceSheet';
    box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#dfe3ee;display:flex;flex-wrap:wrap;gap:10px;padding:14px;align-content:flex-start';
    const cards = [[1, 8], [1, 13], [0, 8], [0, 14], [2, 8], [2, 15], [3, 8], [3, 14]];
    for (const [s, r] of cards) { const c = D.paintCardFace({ id: s * 13 + (r - 3), s, r }, me); c.style.cssText = 'width:150px;height:auto;border-radius:10px'; box.append(c); }
    document.body.append(box);
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'cardface.png'), clip: { x: 0, y: 0, width: 1280, height: 250 } });
  console.log('errors:', errors.length, errors.slice(0, 2));
  await browser.close();
})();
