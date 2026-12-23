// 本人らしい文面（得意なスートの札）を確かめる： node test/scenarios/voice.cjs
const { chromium } = require('playwright-core');
const path = require('path');
const { OUT, BASE, CHROME, fontRoutes } = require('../_env.cjs');
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await fontRoutes(page);
  await page.goto(BASE + '/test/index.html');
  await page.waitForFunction(() => window.__dyn);
  await page.evaluate(() => { window.__autoHuman = true; });
  await page.click('#btnFound');
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
  const out = await page.evaluate(() => {
    const D = window.__dyn, hs = D.state().houses;
    const pop = hs.find(h => (h.base || h.name).includes('虹野ぽっぷ')), other = hs.find(h => h !== pop);
    const R = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];
    const rows = [];
    for (let r = 3; r <= 15; r++) { const c = { id: 3 * 13 + (r - 3), s: 3, r }; const p = D.postInfo(c, pop); rows.push(`♣${R[r - 3]}｜${p.title} ${p.tag}｜${D.postBody(c, pop).replace(/\n/g, ' / ')}`); }
    const SU = ['♠', '♥', '♦', '♣'], line = (c, h) => { const p = D.postInfo(c, h); return `${c.r === 16 ? 'JOKER' : SU[c.s] + R[c.r - 3]}｜${p.title} ${p.tag}｜${D.postBody(c, h).replace(/\n/g, ' / ')}`; };
    const office = [];
    for (const s of [0, 1, 2]) for (let r = 3; r <= 15; r++) office.push(line({ id: s * 13 + (r - 3), s, r }, pop));
    const sp = [line({ id: 0, s: 0, r: 3 }, pop), line({ id: 52, s: 0, r: 16 }, pop), '（ほかの人）' + line({ id: 0, s: 0, r: 3 }, other), '（ほかの人）' + line({ id: 52, s: 0, r: 16 }, other), '（ほかの人）' + line({ id: 42, s: 3, r: 6 }, other),
      '（名前を変えたぽっぷ）' + line({ id: 42, s: 3, r: 6 }, Object.assign({}, pop, { name: 'べつの名前', base: 'べつの名前' }))];
    return { who: pop ? pop.name + (pop.isPlayer ? '（本人）' : '') : 'なし', rows, office, sp };
  });
  console.log('ぽっぷ:', out.who); out.rows.forEach(r => console.log(' ', r));
  console.log('--- 得意でないスート（事務的）'); out.office.forEach(r => console.log(' ', r)); console.log('--- 特殊な札・ほかの人'); out.sp.forEach(r => console.log(' ', r));
  // ぽっぷが♣を投稿するまで待って撮る
  await page.waitForFunction(() => [...document.querySelectorAll('#thread .post')].some(p => /【/.test(p.textContent)), null, { timeout: 150000 }).then(() => page.screenshot({ path: path.join(OUT, 'voice-390x844.png') })).catch(() => console.log('（撮影：ぽっぷの♣の投稿は時間内に出なかった）'));
  console.log('errors:', errors.length, errors);
  await browser.close();
})();
