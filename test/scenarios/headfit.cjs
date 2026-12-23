// タイムラインの頭（日付＋革命・縛り・階段の印）が1段に収まるかを確かめる： node test/scenarios/headfit.cjs 390x844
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
  await page.waitForFunction(() => document.querySelectorAll('#thread .post').length >= 2, null, { timeout: 90000 });
  const put = n => page.evaluate(n => {
    const box = document.getElementById('fhStatus'); box.innerHTML = '';
    const mk = (k, html) => { const e = document.createElement('span'); e.className = 'fbadge fb-' + k; e.innerHTML = html; box.append(e); };
    if (n >= 1) mk('rev', '革命<small>強さ逆転中</small>');
    if (n >= 2) mk('lock', '♣縛り<small>企画だけ</small>');
    if (n >= 3) mk('stairs', '<span class="stairs"><span>5</span><span>4</span><span class="nx">3</span></span>階段縛り<small>次は 3</small>');
    const hd = document.querySelector('.feed-head').getBoundingClientRect(), st = [...box.children].map(c => c.getBoundingClientRect());
    return JSON.stringify({ headH: Math.round(hd.height), cut: st.some(r => r.left < hd.left - 1 || r.right > hd.right + 1), rows: new Set(st.map(r => Math.round(r.top / 8))).size });
  }, n);
  for (const n of [1, 2, 3]) { console.log(n, 'badges:', await put(n)); await page.screenshot({ path: path.join(OUT, `headfit-${n}-${w}x${h}.png`), clip: { x: 0, y: 150, width: w, height: 110 } }); }
  console.log('errors:', errors.length, errors);
  await browser.close();
})();
