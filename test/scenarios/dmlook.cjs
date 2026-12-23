// DMの見た目を確かめる（事務所＝社内チャット、ファンなど＝SNSのDM）： node test/scenarios/dmlook.cjs 390x844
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
  for (const kind of ['dm', 'collab', 'art', 'tip', 'press', 'peak', 'company']) {
    await page.evaluate(k => { const D = window.__dyn; D.pushNote(D.makeNote(k, /peak|company/.test(k) ? { text: '覇権の表記を外しました。今月の結果を受けての対応です。ご確認ください。' } : {})); }, kind);
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(OUT, `dm-${kind}-${w}x${h}.png`), fullPage: false });
    if (kind === 'tip' && await page.locator('.note.sn:not(.mini) .sn-like').count()) { await page.locator('.note.sn:not(.mini) .sn-like').first().click(); console.log('like:', await page.locator('.note.sn:not(.mini) .sn-like').first().getAttribute('class')); await page.waitForTimeout(900); }
  }
  console.log('errors:', errors.length, errors);
  await browser.close();
})();
