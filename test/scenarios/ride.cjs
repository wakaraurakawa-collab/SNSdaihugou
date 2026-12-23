// 話題の奪い合い（場＝話題、後の札は被せ）を確かめる： node test/scenarios/ride.cjs [WxH]
const { chromium } = require('playwright-core');
const path = require('path');
const { OUT, BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errors.push(m.text()); });
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.evaluate(() => {
    window.__autoHuman = true;
    // 投稿とトレンドを記録する
    window.__log = [];
    const seen = new WeakSet();
    setInterval(() => {
      document.querySelectorAll('#thread .post').forEach(p => { if (seen.has(p)) return; seen.add(p);
        const lead = document.querySelectorAll('#thread .post').length === 1;
        window.__log.push((lead ? '\n■ ' : '   └ ') + p.querySelector('.p-head b').textContent + '｜' + p.querySelector('.p-kind').textContent + '｜' + (p.querySelector('.p-ride') ? '［' + p.querySelector('.p-ride').textContent.trim() + '］ ' : '') + p.querySelector('.p-text').textContent); });
      document.querySelectorAll('#liveChat .lc-row.mem').forEach(t => { if (seen.has(t)) return; seen.add(t); window.__log.push('        💬 ' + t.textContent); });
      document.querySelectorAll('#trends .tr-row, .trend-row, [class*="trend"] li').forEach(t => { if (seen.has(t)) return; seen.add(t); window.__log.push('   ＝ ' + t.textContent.replace(/\s+/g, ' ').slice(0, 90)); });
    }, 60);
  });
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  let shot = false;
  for (let i = 0; i < 150 && !shot; i++) {
    await page.waitForTimeout(500);
    if (await page.evaluate(() => document.querySelectorAll('#thread .post').length >= 3)) { await page.screenshot({ path: path.join(OUT, `ride-${w}x${h}.png`) }); shot = true; }
  }
  await page.waitForTimeout(45000);
  console.log((await page.evaluate(() => window.__log.join('\n'))).slice(-5600));
  console.log('shot:', shot, 'errors:', errors.length, errors.slice(0, 3));
  await browser.close();
})();
