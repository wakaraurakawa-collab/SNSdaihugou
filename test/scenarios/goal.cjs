// モードと目標、自分の番の合図を撮る： node test/scenarios/goal.cjs 390x844
//   エンドレスで始め、覇権5回ぶんの履歴を足して、月末の「卒業を申し出る」→ 終わりの画面まで
const { chromium } = require('playwright-core');
const path = require('path');
const { OUT, BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.screenshot({ path: path.join(OUT, `goal-title-${w}x${h}.png`) });
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 180000 });
  await page.waitForTimeout(330);
  await page.screenshot({ path: path.join(OUT, `goal-turn-${w}x${h}.png`) });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, `goal-turn2-${w}x${h}.png`) });
  await page.evaluate(() => {
    const d = window.__dyn, me = d.dyn.houses.find(x => x.isPlayer);
    d.dyn.mode = 'endless';      // 契約を更新したあとの状態にする（題名画面では選べなくなった）
    for (let i = 0; i < 5; i++) me.history.push({ gen: 0, title: '大富豪', delta: 4, power: 14, pos: 0, n: 4, fol: 100 });
    window.__autoHuman = true; window.__ff = true;
    const legal = d.game.legalPlays(0);
    if (d.UI.finish) d.UI.finish(legal[0] || null);     // いまの手番を進める（以降は自動）
  });
  await page.waitForFunction(() => !document.getElementById('chronicle').hidden, null, { timeout: 180000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, `goal-chron-${w}x${h}.png`), fullPage: false });
  const mode = await page.evaluate(() => window.__dyn.dyn.mode);
  const canRetire = await page.evaluate(() => !document.getElementById('btnRetire').hidden);
  if (canRetire) {
    await page.click('#btnRetire');
    // 卒業の記事（特別なニュース）が出る。撮ってから閉じる
    await page.waitForFunction(() => !document.getElementById('news').hidden && !!document.querySelector('#news .nw-voices'), null, { timeout: 20000 });
    await page.waitForTimeout(500);
    console.log('卒業の記事:', (await page.textContent('#news .news-h')).trim());
    await page.screenshot({ path: path.join(OUT, `gradnews-${w}x${h}.png`) });
    await page.evaluate(() => { const b = document.querySelector('#news .news-body'); b.scrollTop = b.scrollHeight; });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, `gradnews-end-${w}x${h}.png`) });
    await page.click('#news .news-close');
    await page.waitForFunction(() => !document.getElementById('gameover').hidden, null, { timeout: 20000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, `goal-retire-${w}x${h}.png`) });
  }
  console.log('mode:', mode, 'canRetire:', canRetire, 'errors:', errors.length, errors);
  await browser.close();
})();
