// 投げ銭のカード：「お礼を言う」が確実に効くこと、お礼のあともメッセージが読めること： node test/scenarios/tipthanks.cjs [WxH]
const { chromium } = require('playwright-core');
const path = require('path');
const { OUT, BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.evaluate(() => { window.__autoHuman = true; });
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  // 対局を自分の番で止めておく（止めないと、確認の途中で自分の番が来て、投げ銭のカードが片付けられることがある）
  await page.evaluate(() => { window.__autoHuman = false; });
  const mine = () => { const D = window.__dyn; return !!D.UI.finish && D.UI.mode === 'play' && D.game.legalPlays(0).length > 0 && !document.body.classList.contains('waiting'); };
  await page.waitForTimeout(300);
  for (let k = 0; k < 8; k++) { await page.waitForFunction(mine, null, { timeout: 200000 }); await page.waitForTimeout(1500); if (await page.evaluate(mine)) break; }
  // パスして見ている状態を作って、投げ銭のカードを出す
  const show = msg => page.evaluate(msg => { const D = window.__dyn, A = D.After; window.__autoHuman = false;
    D.UI.mode = null; A.on = true; A.kind = 'pass'; A.tok++; A.tip = { name: 'ながいなまえのファン', amt: 500, msg, done: false }; D.afterShow(); }, msg);
  const info = () => page.evaluate(() => { const el = document.getElementById('tipCard'), m = el.querySelector('.tc-msg'), b = el.querySelector('.tc-btn'), d = el.querySelector('.tc-done'), mr = m.getBoundingClientRect(), nb = document.getElementById('notes').getBoundingClientRect();
    const br = (b || d).getBoundingClientRect(), top = document.elementFromPoint(br.left + br.width / 2, br.top + br.height / 2);
    return { hidden: el.hidden, thanked: el.classList.contains('thanked'), msgW: Math.round(mr.width), msgAll: m.scrollHeight <= m.clientHeight + 2, done: d ? d.textContent : null, btnOnTop: !!(top && (top === (b || d) || (b || d).contains(top))), tipTop: Math.round(el.getBoundingClientRect().top), notesBottom: Math.round(nb.bottom) }; });
  const msg = '初見です。いま来ました。次の投稿まで待ってます。いつも元気をもらっています。';
  // 1) せり上がる途中（出てから80ms）に、ボタンの少し外側を押しても効く
  await show(msg);
  await page.evaluate(() => { const D = window.__dyn; D.pushNote(D.makeNote('tanto', { text: 'ここは様子を見ましょう。' })); D.pushNote(D.makeNote('art', { text: 'いつも見てます！' })); });
  await page.waitForTimeout(80);
  let r = await page.evaluate(() => { const b = document.querySelector('#tipCard .tc-btn').getBoundingClientRect(); return { x: b.left - 8, y: b.top - 7 }; });
  await page.touchscreen.tap(r.x, r.y);
  await page.waitForTimeout(350);
  console.log('1 出た直後に、ボタンの少し外を押す:', JSON.stringify(await info()));
  await page.screenshot({ path: path.join(OUT, `tipthanks-done-${w}x${h}.png`) });
  // 2) DMが積まれた状態で、カードが落ち着いてから押す（DMがボタンに重なっていないこと）
  await page.waitForTimeout(1700);
  await show(msg);
  await page.waitForTimeout(900);
  console.log('2 押す前:', JSON.stringify(await info()));
  await page.screenshot({ path: path.join(OUT, `tipthanks-before-${w}x${h}.png`) });
  r = await page.evaluate(() => { const b = document.querySelector('#tipCard .tc-btn').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await page.touchscreen.tap(r.x, r.y);
  await page.waitForTimeout(350);
  console.log('2 押した後:', JSON.stringify(await info()));
  console.log('errors:', errors.length, errors.slice(0, 2));
  await browser.close();
})();
