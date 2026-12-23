const { chromium } = require('playwright-core');
const path = require('path');
const { OUT, BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.evaluate(() => { window.__autoHuman = true; });
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  await page.waitForFunction(() => { const r = [...document.querySelectorAll('#liveChat .lc-row')]; const i = r.findIndex(x => x.classList.contains('mem')); return i >= 0 && i >= r.length - 4 && i <= r.length - 2; }, null, { timeout: 120000, polling: 50 });
  await page.screenshot({ path: path.join(OUT, 'mem-390x844.png') });
  console.log('errors:', errors.length);
  await browser.close();
})();
