// 畳んだDMの動き：ひとことは揺れて届く／畳んだDMも沈んで消える／事務所の人の帯の角： node test/scenarios/dmmotion.cjs [WxH]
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
  await page.evaluate(() => { window.__autoHuman = false; });
  const mine = () => { const D = window.__dyn; return !!D.UI.finish && D.UI.mode === 'play' && D.game.legalPlays(0).length > 0 && !document.body.classList.contains('waiting'); };
  await page.waitForTimeout(300);
  for (let k = 0; k < 8; k++) { await page.waitForFunction(mine, null, { timeout: 200000 }); await page.waitForTimeout(1500); if (await page.evaluate(mine)) break; }
  await page.evaluate(() => { const D = window.__dyn; D.Notify.meeting = true; D.Notify.held = []; document.getElementById('notes').innerHTML = ''; });
  const push = (k, text) => page.evaluate(([k, text]) => { const D = window.__dyn, n = D.makeNote(k, { text }); n.meeting = true; D.pushNote(n); }, [k, text]);
  const look = () => page.evaluate(() => [...document.querySelectorAll('#notes .note')].map(n => { const cs = getComputedStyle(n); return { cls: n.className.replace('note ', ''), anim: cs.animationName, radius: cs.borderTopLeftRadius, x: Math.round(n.getBoundingClientRect().left * 10) / 10, op: +(+cs.opacity).toFixed(2) }; }));
  // 1) ひとこと：届いた直後に左右へ揺れる（位置が動く）
  await push('micro', 'いまの投稿、数字は見ています。');
  const xs = []; for (let i = 0; i < 14; i++) { await page.waitForTimeout(45); xs.push((await look())[0].x); }
  console.log('1 ひとこと：', JSON.stringify((await look())[0]), '横の位置の幅', Math.max(...xs) - Math.min(...xs));
  // 2) ファンのDM：揺れない
  await page.evaluate(() => { document.getElementById('notes').innerHTML = ''; });
  await push('art', 'いつも見てます！');
  const ys = []; for (let i = 0; i < 14; i++) { await page.waitForTimeout(45); ys.push((await look())[0].x); }
  console.log('2 ファン：', JSON.stringify((await look())[0]), '横の位置の幅', Math.max(...ys) - Math.min(...ys));
  // 3) 畳んだDMを消す：沈む動きになり、薄くなっていく
  await push('tanto', 'ここは様子を見ましょう。');
  await page.waitForTimeout(900);
  await page.evaluate(() => { document.querySelectorAll('#notes .note').forEach(n => { if (n._t) for (const k in n._t) clearTimeout(n._t[k]); n.classList.remove('peek'); }); });
  await page.waitForTimeout(400);
  console.log('3 畳んだ状態：', JSON.stringify(await look()));
  await page.evaluate(() => { document.querySelector('#notes .note.ws').click(); });
  const seen = []; for (let i = 0; i < 30; i++) { await page.waitForTimeout(40); const l = await look(); const o = l.find(x => /out/.test(x.cls)); if (o) seen.push(o.anim + ':' + o.op); }
  console.log('3 消えるところ：', seen.slice(0, 8).join(' '), '｜残り', (await look()).length);
  console.log('errors:', errors.length, errors.slice(0, 2));
  await browser.close();
})();
