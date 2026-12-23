const { chromium } = require('playwright-core');
const { BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.evaluate(() => { window.__autoHuman = false; });
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  for (const sel of ['.ws-react', '.sn-like']) {
    await page.evaluate(() => document.querySelectorAll('#notes .note').forEach(n => n.remove()));
    await page.evaluate((sel) => { const D = window.__dyn; D.pushNote(D.makeNote(sel === '.ws-react' ? 'company' : 'art', { text: 'テスト用の連絡です。確認をお願いします。二行に収まらない長さにして、畳まれたときに開くボタンが出るようにしています。もう少しだけ続きます。' })); }, sel);
    await page.waitForTimeout(400);
    await page.waitForTimeout(1600);
    if (await page.evaluate(() => !!document.querySelector('#notes .note.mini.more'))) { await page.click('#notes .note.mini.more'); await page.waitForTimeout(500); }
    const r = await page.evaluate((sel) => { const b = [...document.querySelectorAll('#notes ' + sel)].find(x => x.getBoundingClientRect().width > 0); if (!b) return [...document.querySelectorAll('#notes .note')].map(n => n.className).join(' / '); const q = b.getBoundingClientRect(); const at = (x, y) => { const e = document.elementFromPoint(x, y); return !!(e && (e === b || b.contains(e))); }; return { w: Math.round(q.width), h: Math.round(q.height), above10: at(q.left + q.width / 2, q.top - 10), left14: at(q.left - 14, q.top + q.height / 2), below10: at(q.left + q.width / 2, q.bottom + 10) }; }, sel);
    console.log(sel, JSON.stringify(r));
  }
  console.log('errors:', errors.length);
  await browser.close();
})();
