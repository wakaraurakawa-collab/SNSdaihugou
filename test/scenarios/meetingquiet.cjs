// 企画会議（手札の交換）のあいだは、郷田の連絡だけが出る： node test/scenarios/meetingquiet.cjs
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
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  // 1) 仕組みだけ：会議中にふつうの連絡を出しても表示されず、終わると届く
  const r = await page.evaluate(async () => {
    const D = window.__dyn, wait = ms => new Promise(r => setTimeout(r, ms));
    document.querySelectorAll('#notes .note').forEach(n => n.remove());
    const n0 = D.Notify.items.length;
    D.meetingBegin();
    D.pushNote(D.makeNote('tanto', { text: '会議中に届いた担当からの連絡' }));
    D.pushNote(D.makeNote('art', { text: '会議中に届いたファンからの連絡' }));
    const m = D.makeNote('peak', { text: '企画会議の決定です。' }); m.meeting = true; D.pushNote(m);
    await wait(300);
    const during = { shown: [...document.querySelectorAll('#notes .note')].length, items: D.Notify.items.length - n0, held: D.Notify.held.length };
    D.meetingEnd();
    await wait(3000);
    return { during, after: { items: D.Notify.items.length - n0, held: D.Notify.held.length } };
  });
  console.log('仕組み:', JSON.stringify(r));
  // 2) 実際の2ヶ月目の企画会議：会議中に表示された連絡の差出人
  await page.evaluate(() => {
    window.__dyn.testSet(true); window.__seen = new Set(); window.__held = 0;
    setInterval(() => { const D = window.__dyn; if (!D.Notify.meeting) return; window.__meet = true; window.__held = Math.max(window.__held, D.Notify.held.length);
      document.querySelectorAll('#notes .note:not(.leaving)').forEach(n => { if (n.dataset.t0) return; n.dataset.t0 = 1; }); }, 50);
    const D = window.__dyn, orig = document.getElementById('notes');
    new MutationObserver(ms => { if (!D.Notify.meeting) return; for (const m of ms) for (const el of m.addedNodes) if (el.classList && el.classList.contains('note')) window.__seen.add((el.querySelector('.ws-who b, .sn-who b, .mn-t b') || {}).textContent || '?'); }).observe(orig, { childList: true });
  });
  await page.waitForFunction(() => window.__meet, null, { timeout: 200000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, 'meetingquiet-390x844.png') });
  await page.waitForFunction(() => !window.__dyn.Notify.meeting, null, { timeout: 60000 });
  console.log('実際の会議中に出た連絡の差出人:', JSON.stringify(await page.evaluate(() => [...window.__seen])), '｜預かった数（最大）:', await page.evaluate(() => window.__held));
  console.log('errors:', errors.length, errors.slice(0, 2));
  await browser.close();
})();
