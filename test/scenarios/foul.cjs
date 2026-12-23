// 反則上がりの反応（運営の連絡・コメント欄）を撮る： node test/scenarios/foul.cjs 390x844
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
  await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 120000 });
  await page.evaluate(() => { const d = window.__dyn; d.chatOnFinish({ p: 0, foul: true, pos: 4 }, d.dyn.houses.find(x => x.isPlayer)); d.pressureOnFoul(); });
  const seen = new Set(), dms = [];
  for (let i = 1; i <= 5; i++) {
    await page.waitForTimeout(i === 1 ? 3000 : 3200);
    await page.screenshot({ path: path.join(OUT, `foul-${i}-${w}x${h}.png`) });
    for (const t of await page.evaluate(() => [...document.querySelectorAll('#liveChat .lc-row')].map(e => (e.classList.contains('tip') ? '[投げ銭] ' : e.classList.contains('sys') ? '[お知らせ] ' : '') + e.textContent))) seen.add(t);
    for (const t of await page.evaluate(() => [...document.querySelectorAll('#notes .note, #notes > *')].map(e => e.textContent.slice(0, 90)))) if (!dms.includes(t)) dms.push(t);
  }
  console.log([...seen].join('\n'));
  console.log('DM:', dms);
  const notes = await page.evaluate(() => [...document.querySelectorAll('.toast, .note, [class*="toast"]')].map(e => e.textContent.slice(0, 80)));
  console.log('notes:', notes.slice(0, 6));
  console.log('errors:', errors.length, errors);
  await browser.close();
})();
