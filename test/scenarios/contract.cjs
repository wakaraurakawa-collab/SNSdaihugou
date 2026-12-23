// 1年契約の満了 → 契約更新の書類 → 更新する（無期限）／更新しない（1周年の結果）： node test/scenarios/contract.cjs [WxH]
const { chromium } = require('playwright-core');
const path = require('path');
const { OUT, BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
  const browser = await chromium.launch({ executablePath: CHROME });
  const errors = [];
  for (const renew of [true, false]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errors.push(m.text()); });
    await fontRoutes(page);
    await page.goto(BASE + '/test/index.html');
    await page.waitForFunction(() => window.__dyn);
    if (renew) await page.screenshot({ path: path.join(OUT, `contract-title-${w}x${h}.png`) });
    if (renew) console.log('題名画面にモード選択がない:', await page.evaluate(() => !document.querySelector('#titleScreen .mode-pick') && !!document.querySelector('#titleScreen .po-term')));
    await page.click('#btnFound');
    await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
    await page.evaluate(() => {
      const d = window.__dyn, s = d.state(), me = s.houses.find(x => x.isPlayer);
      for (let g = 1; g <= 11; g++) me.history.push({ gen: g, title: g % 4 === 0 ? '大富豪' : '平民', delta: 1, power: 10, pos: g % 4 === 0 ? 0 : 1, n: 4, fol: 1000 * g });
      s.gen = 12;                                   // 12ヶ月目のつもりで、この月を最後まで進める
      window.__autoHuman = true; window.__ff = true;
      const legal = d.game.legalPlays(0);
      if (d.UI.finish) d.UI.finish(legal[0] || null);
    });
    await page.waitForFunction(() => !document.getElementById('chronicle').hidden, null, { timeout: 150000 });
    await page.waitForTimeout(400);
    console.log(renew ? '— 更新する' : '— 更新しない', '｜月末のボタン:', await page.textContent('#btnNextGen'), '｜モード:', await page.evaluate(() => window.__dyn.state().mode));
    await page.click('#btnNextGen');
    await page.waitForFunction(() => !document.getElementById('contract').hidden, null, { timeout: 20000 });
    await page.waitForTimeout(400);
    if (renew) await page.screenshot({ path: path.join(OUT, `contract-${w}x${h}.png`) });
    console.log('  書類の先頭から見えている:', await page.evaluate(() => document.querySelector('#contract .sheet').scrollTop === 0), '｜提出ボタン（選ぶ前）:', await page.evaluate(() => document.getElementById('btnContract').disabled ? '押せない' : '押せる'));
    await page.click(`#conDoc .sh-plan[data-v="${renew ? 1 : 0}"]`);
    await page.click('#conDoc .rp-mystamp');
    await page.waitForTimeout(500);
    if (renew) { await page.evaluate(() => { document.querySelector('#conDoc .sh-plans').scrollIntoView({ block: 'center' }); }); await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, `contract-end-${w}x${h}.png`) }); }
    await page.click('#btnContract');
    if (renew) {
      await page.waitForFunction(() => document.getElementById('contract').hidden && window.__dyn.state().mode === 'endless', null, { timeout: 15000 });
      await page.waitForFunction(() => window.__dyn.UI.mode === 'play' || /13/.test(document.getElementById('genLabel').textContent), null, { timeout: 60000 });
      console.log('  更新後｜モード:', await page.evaluate(() => window.__dyn.state().mode), '｜上の表示:', (await page.textContent('#genLabel')).trim(), '｜1年の記録:', await page.evaluate(() => { const b = JSON.parse(localStorage.getItem('sns-daifugo:bestYear') || 'null'); return b ? b.followers + '人' : 'なし'; }), '｜保存:', await page.evaluate(() => { const b = JSON.parse(localStorage.getItem('sns-daifugo:dynasty') || 'null'); return b ? b.mode + '・' + b.gen + 'ヶ月目' : 'なし'; }));
    } else {
      await page.waitForFunction(() => !document.getElementById('gameover').hidden, null, { timeout: 15000 });
      console.log('  更新しない｜終わりの画面:', (await page.textContent('#goTitle')).trim(), '／', (await page.textContent('#goSub')).trim().slice(0, 40));
    }
    await page.close();
  }
  console.log('errors:', errors.length, errors.slice(0, 3));
  await browser.close();
})();
