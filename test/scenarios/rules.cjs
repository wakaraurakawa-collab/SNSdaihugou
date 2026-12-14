// はじめての「大富豪のルール」を撮る： node test/scenarios/rules.cjs 390x844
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
  await page.evaluate(() => { window.__started = false; window.__dyn.openRules(() => { window.__started = true; }, true); });
  for (let i = 1; i <= 6; i++) {
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUT, `rules-${i}-${w}x${h}.png`) });
    await page.click('#rulesNext');
  }
  const ok = await page.evaluate(() => window.__started && document.getElementById('rulesScreen').hidden);
  console.log('finished:', ok, 'errors:', errors.length, errors);
  await browser.close();
})();
