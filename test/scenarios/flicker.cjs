// 画面のちらつきを探す：自動で遊ばせながら画面を連続で録り、前後と大きく違う「一瞬だけの画面」を見つける
//   node test/scenarios/flicker.cjs 390x844 [秒]
const { chromium } = require('playwright-core');
const fs = require('fs');
const { BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
  const secs = Number(process.argv[3] || 60), dir = process.argv[4] || '/tmp/flk';
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = [], log = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.text().startsWith('FLK')) log.push(m.text()); });
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.evaluate(() => { window.__autoHuman = true; });
  await page.click('#btnFound');
  await page.waitForTimeout(2500);
  // 大きな作り直し（子をまとめて消して入れ直す）と、画面全体にかかる属性の変化を記録する
  await page.evaluate(() => {
    const t0 = performance.now();
    const name = n => n.id ? '#' + n.id : (n.className && typeof n.className === 'string' ? '.' + n.className.split(' ').slice(0, 2).join('.') : n.nodeName);
    new MutationObserver(ms => {
      for (const m of ms) {
        if (m.type === 'childList' && m.removedNodes.length >= 3 && m.target.nodeType === 1) console.log(`FLK ${Math.round(performance.now() - t0)} rebuild ${name(m.target)} -${m.removedNodes.length} +${m.addedNodes.length}`);
        if (m.type === 'attributes' && (m.target === document.documentElement || m.target === document.body || ['app', 'table', 'desk', 'game', 'feed', 'me', 'hand'].includes(m.target.id))) console.log(`FLK ${Math.round(performance.now() - t0)} attr ${name(m.target)} ${m.attributeName}=${String(m.target.getAttribute(m.attributeName)).slice(0, 60)}`);
      }
    }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'data-mood', 'style'] });
    window.__flkT0 = t0;
  });
  const cdp = await page.context().newCDPSession(page);
  let n = 0; const times = [];
  cdp.on('Page.screencastFrame', async f => {
    fs.writeFileSync(`${dir}/f${String(n).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64'));
    times.push(await page.evaluate(() => Math.round(performance.now() - window.__flkT0)).catch(() => -1)); n++;
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 60, everyNthFrame: 1 });
  await page.waitForTimeout(secs * 1000);
  await cdp.send('Page.stopScreencast');
  fs.writeFileSync(`${dir}/times.json`, JSON.stringify(times));
  fs.writeFileSync(`${dir}/log.txt`, log.join('\n'));
  console.log('frames:', n, 'log lines:', log.length, 'errors:', errors.length, errors);
  await browser.close();
})();
