// 自分の番まわりを撮る： node test/scenarios/turn.cjs 390x844
//   1) デビューした月のマネージャーの助言（札が持ち上がって光る） 2) 出せる札がないときの「パスします」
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
  await page.click('#btnFound');
  const myTurn = () => page.waitForFunction(() => window.__dyn.UI.mode === 'play' && window.__dyn.UI.finish, null, { timeout: 180000 });
  await myTurn();
  await page.waitForTimeout(1400);
  await page.screenshot({ path: path.join(OUT, `turn-guide-${w}x${h}.png`) });
  const recN = await page.evaluate(() => document.querySelectorAll('#hand .card.rec').length + (document.getElementById('btnPass').classList.contains('rec') ? 100 : 0));
  // 場に札があるときだけ「出せる札がない」ことにする
  await page.evaluate(() => { const g = window.__dyn.game, orig = g.legalPlays.bind(g); window.__orig = orig; g.legalPlays = p => (p === 0 && g.field.top ? [] : orig(p)); });
  let passed = false;
  for (let i = 0; i < 12 && !passed; i++) {
    const top = await page.evaluate(() => !!window.__dyn.game.field.top);
    if (i > 0 && top) {
      await page.waitForTimeout(450);
      await page.screenshot({ path: path.join(OUT, `turn-nopass-${w}x${h}.png`) });
      await page.waitForFunction(() => window.__dyn.UI.mode !== 'play', null, { timeout: 8000 });
      passed = true; break;
    }
    await page.evaluate(() => { const d = window.__dyn; const legal = window.__orig(0); d.UI.finish(legal[0] || null); });
    await page.waitForFunction(() => window.__dyn.UI.mode !== 'play', null, { timeout: 8000 });
    await myTurn();
  }
  console.log('rec:', recN, 'autoPassed:', passed, 'errors:', errors.length, errors);
  await browser.close();
})();
