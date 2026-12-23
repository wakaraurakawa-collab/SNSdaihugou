// コメント欄のクリップを確かめる： node test/scenarios/clip.cjs 390x844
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
  await page.evaluate(() => { window.__autoHuman = true; });
  await page.click('#btnFound');
  // 8切りか切り札が出て、クリップが流れるまで待つ
  await page.waitForFunction(() => document.querySelectorAll('.lc-row.clip').length >= 1, null, { timeout: 240000 });
  await page.waitForTimeout(1500);
  console.log('clips:', await page.evaluate(() => [...document.querySelectorAll('.lc-row.clip')].map(r => r.innerText.replace(/\n/g, ' | '))));
  await page.screenshot({ path: path.join(OUT, `clip-${w}x${h}.png`) });
  console.log('errors:', errors.length, errors);
  await browser.close();
})();
