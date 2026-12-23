// テストプレイ（放置で早送り、操作で通常の速さ）： node test/scenarios/testplay.cjs [WxH]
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
  const st = () => page.evaluate(() => { const d = window.__dyn; return { on: d.TestPlay.on, idle: d.TestPlay.idle, auto: !!window.__autoHuman, gen: d.state() ? d.state().gen : 0, badge: (document.getElementById('testBadge') || {}).textContent || '', badgeHidden: !document.getElementById('testBadge') || document.getElementById('testBadge').hidden, myTurn: !!d.UI.finish }; });
  console.log('はじめ（切）:', JSON.stringify(await st()));
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  // メニューから入にする
  await page.click('#btnMenu'); await page.waitForTimeout(300);
  await page.click('#mTest'); console.log('メニューのボタン:', await page.textContent('#mTest'));
  await page.click('#mClose'); await page.waitForTimeout(300);
  console.log('入にした直後:', JSON.stringify(await st()));
  // 放置：早送りになって、月が進む
  const t0 = Date.now();
  await page.waitForFunction(() => window.__dyn.TestPlay.idle, null, { timeout: 8000 });
  console.log('放置', ((Date.now() - t0) / 1000).toFixed(1) + '秒で早送りに:', JSON.stringify(await st()));
  await page.screenshot({ path: path.join(OUT, `testplay-ff-${w}x${h}.png`) });
  await page.waitForFunction(() => window.__dyn.state().gen >= 3, null, { timeout: 240000 });
  console.log('3ヶ月目まで', ((Date.now() - t0) / 1000).toFixed(0) + '秒:', JSON.stringify(await st()));
  // 自分の番が来るのを待って、触る → 通常の速さに戻り、自分の番は勝手に進まない
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play' && !document.querySelector('.overlay:not([hidden])'), null, { timeout: 60000 });
  await page.mouse.click(Math.round(w / 2), Math.round(h * 0.45));
  await page.waitForTimeout(200);
  console.log('触った直後:', JSON.stringify(await st()));
  // 出せる札がある自分の番まで、キー入力（操作あつかい）を続けながら待つ
  for (let i = 0; i < 200; i++) {
    await page.keyboard.press('Shift');
    if (await page.evaluate(() => { const d = window.__dyn; return !!d.UI.finish && d.UI.mode === 'play' && d.game.legalPlays(0).length > 0 && !document.querySelector('.overlay:not([hidden])'); })) break;
    await page.waitForTimeout(500);
  }
  await page.keyboard.press('Shift');
  const a = await st(); await page.waitForTimeout(2500); const b = await st();
  console.log('自分の番で2.5秒待つ:', JSON.stringify({ before: a.myTurn, after: b.myTurn, idle: b.idle }));
  await page.screenshot({ path: path.join(OUT, `testplay-normal-${w}x${h}.png`) });
  // また放置すると早送りに戻る
  await page.waitForFunction(() => window.__dyn.TestPlay.idle, null, { timeout: 8000 });
  console.log('また放置:', JSON.stringify(await st()));
  // 切にする
  await page.click('#btnMenu'); await page.waitForTimeout(300); await page.click('#mTest'); await page.click('#mClose');
  console.log('切にした:', JSON.stringify(await st()), '保存:', await page.evaluate(() => localStorage.getItem('sns-daifugo:testplay')));
  console.log('errors:', errors.length, errors.slice(0, 3));
  await browser.close();
})();
