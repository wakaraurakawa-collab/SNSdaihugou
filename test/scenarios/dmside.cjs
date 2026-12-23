// DMが積み重なるとコメント欄の上に移る： node test/scenarios/dmside.cjs [WxH]
const { chromium } = require('playwright-core');
const path = require('path');
const { OUT, BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.evaluate(() => { window.__autoHuman = true; });
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  await page.waitForFunction(() => document.querySelectorAll('#thread .post').length >= 2, null, { timeout: 90000 });
  await page.evaluate(() => { window.__autoHuman = false; });
  await page.waitForFunction(() => !!window.__dyn.UI.finish, null, { timeout: 90000 });
  const geo = () => page.evaluate(() => {
    const b = document.getElementById('notes'), c = document.getElementById('liveChat').getBoundingClientRect(), f = document.querySelector('#thread').getBoundingClientRect();
    const ns = [...b.querySelectorAll('.note:not(.out)')].map(n => { const r = n.getBoundingClientRect(); return { mini: n.classList.contains('mini'), l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom) }; });
    return { side: b.classList.contains('side'), chat: [Math.round(c.left), Math.round(c.right), Math.round(c.top), Math.round(c.bottom)], notes: ns, insideChat: ns.filter(n => n.mini).every(n => n.l >= c.left - 1 && n.r <= c.right + 1 && n.b <= c.bottom + 2) };
  });
  const push = (k, t) => page.evaluate(([k, t]) => { const D = window.__dyn; D.pushNote(D.makeNote(k, { text: t })); }, [k, t]);
  await page.evaluate(() => document.querySelectorAll('#notes .note').forEach(n => n.remove()));
  await push('tanto', 'ここは様子を見ましょう。強い企画は、次の話題まで取っておくのがよいと思います。');
  await page.waitForTimeout(500);
  console.log('届いた直後（全文が読める幅）:', JSON.stringify(await page.evaluate(() => { const n = document.querySelector('#notes .note'), t = n.querySelector('.mn-t'), r = n.getBoundingClientRect(); return { peek: n.classList.contains('peek'), w: Math.round(r.width), h: Math.round(r.height), allText: t.scrollHeight <= t.clientHeight + 2, left: Math.round(r.left), right: Math.round(r.right) }; })));
  await page.screenshot({ path: path.join(OUT, `dmside-peek-${w}x${h}.png`) });
  await page.waitForFunction(() => !document.querySelector('#notes .note.peek'), null, { timeout: 8000 });
  await page.waitForTimeout(400);
  console.log('1件（収納後）:', JSON.stringify(await geo()));
  await page.screenshot({ path: path.join(OUT, `dmside-1-${w}x${h}.png`) });
  await push('peak', '月間1位が続いています。来月も同じ水準を求めます。'); await page.waitForTimeout(300);
  await push('art', 'いつも見てます！今日の配信もたのしみです。'); await page.waitForFunction(() => !document.querySelector('#notes .note.peek'), null, { timeout: 9000 }); await page.waitForTimeout(400);
  console.log('3件:', JSON.stringify(await geo()));
  await page.screenshot({ path: path.join(OUT, `dmside-3-${w}x${h}.png`) });
  // 積まれたDM（叱責でないもの）をタップ → 👍／♥ がついて消える。開かない
  const before = await page.evaluate(() => document.querySelectorAll('#notes .note:not(.out)').length);
  await page.locator('#notes .note.mini:not(.grave):not(.stay) .mn-t').first().click(); await page.waitForTimeout(250);
  const mid = await page.evaluate(() => ({ reacted: document.querySelectorAll('#notes .note.reacted').length, big: document.querySelectorAll('#notes .note:not(.mini):not(.out)').length }));
  await page.waitForTimeout(1100);
  console.log('積まれたDMをタップ:', JSON.stringify({ before, mid, after: await page.evaluate(() => document.querySelectorAll('#notes .note:not(.out)').length) }));
  // 1件以下に減っても、コメント欄の上のまま。新しく届いたDMも、畳まれるとコメント欄の上
  await page.evaluate(() => document.querySelectorAll('#notes .note').forEach(n => n.remove()));
  await push('sales', '営業の日比野です。案件のご相談が1件あります。'); await page.waitForFunction(() => !document.querySelector('#notes .note.peek'), null, { timeout: 9000 }); await page.waitForTimeout(400);
  console.log('ぜんぶ消えたあとの1件:', JSON.stringify(await geo()));
  await page.screenshot({ path: path.join(OUT, `dmside-sticky-${w}x${h}.png`) });
  console.log('errors:', errors.length, errors.slice(0, 2));
  await browser.close();
})();
