// 縛りの札・階段・逆転の見た目を撮る： node test/scenarios/lockbadge.cjs 390x844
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
  await page.evaluate(async () => {
    const d = window.__dyn, g = d.game || window.__dyn.getGame?.();
    const f = d.fx || d; await (f.showLock || d.showLock)([2]); await (f.showStairs || d.showStairs)(5, 6, 7);
    const box = document.getElementById('fhStatus');
    box.insertAdjacentHTML('afterbegin', '<span class="fbadge fb-upd">革命<small>強さ逆転中</small></span><span class="fbadge fb-lock" style="--bc:var(--sc)">♦縛り<small>告知だけ</small></span>');
  });
  await page.waitForTimeout(1600);
  await page.screenshot({ path: path.join(OUT, `lockbadge-${w}x${h}.png`) });
  console.log('errors:', errors.length, errors);
  await browser.close();
})();
