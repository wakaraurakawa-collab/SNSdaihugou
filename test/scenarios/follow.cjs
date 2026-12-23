// フォローのボタンを押して確かめる： node test/scenarios/follow.cjs 390x844
const { chromium } = require('playwright-core');
const path = require('path');
const { OUT, BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: w < 600 });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  await page.evaluate(() => { Math.random = (r => () => r() * 0.5)(Math.random); });   // フォロー返しが起きやすいように
  const btns = page.locator('.w-follow');
  console.log('buttons:', await btns.count(), 'before:', await btns.first().textContent());
  await btns.first().click();
  console.log('after 1 click:', await btns.first().textContent(), JSON.stringify(await page.evaluate(() => window.__dyn.followSet())));
  await page.waitForTimeout(5600);
  console.log('after wait:', await btns.first().textContent(), '| note:', await page.evaluate(() => (document.querySelector('#notes .note') || {}).textContent || '(none)'));
  await page.screenshot({ path: path.join(OUT, `follow-${w}x${h}.png`) });
  await btns.nth(1).click(); await btns.nth(1).click();
  console.log('toggle twice:', await btns.nth(1).textContent());
  console.log('errors:', errors.length, errors);
  await browser.close();
})();
