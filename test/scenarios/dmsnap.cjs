// DM・投げ銭・通知の一覧の「見た目の記録」をとる／前の記録と比べる（整理しても見た目が変わっていないことの確認）
//   記録： node test/scenarios/dmsnap.cjs save   → test/_snap/dm-base.json
//   比較： node test/scenarios/dmsnap.cjs check  → 差があれば、どの状態のどの要素のどの値かを出す
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const { BASE, CHROME, fontRoutes } = require('../_env.cjs');
const MODE = process.argv[2] || 'check', FILE = process.env.SNAP || path.join(__dirname, '..', '_snap', 'dm-base.json');
const SIZES = process.env.SIZES ? process.env.SIZES.split(',').map(x => x.split('x').map(Number)) : [[390, 844], [1280, 800], [360, 640], [844, 390]];
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const out = {}, errors = [];
  for (const [w, h] of SIZES) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    page.on('pageerror', e => errors.push(String(e)));
    await fontRoutes(page);
    await page.addInitScript(() => { Date.prototype.getHours = () => 21; Date.prototype.getMinutes = () => 7; });
    await page.goto(BASE + '/test/index.html');
    await page.waitForFunction(() => window.__dyn);
    await page.evaluate(() => { window.__autoHuman = true; });
    await page.click('#btnFound');
    await page.waitForFunction(() => window.__dyn.UI.mode === 'play', null, { timeout: 60000 });
    await page.evaluate(() => { window.__autoHuman = false; });
    // 出せる札がある自分の番で止める（出せる札がない番は自動でパスになってゲームが進み、記録が揺れる）
    // 自動操作を切った直後は、切る前に仕掛けられた自動の1手がまだ残っていることがある。止まったあと1.5秒たっても同じ番のままであることを確かめる
    const mine = () => { const D = window.__dyn; return !!D.UI.finish && D.UI.mode === 'play' && D.game.legalPlays(0).length > 0 && !document.body.classList.contains('waiting'); };
    await page.waitForTimeout(300);
    for (let k = 0; k < 8; k++) { await page.waitForFunction(mine, null, { timeout: 200000 }); await page.waitForTimeout(1500); if (await page.evaluate(mine)) break; }
    await page.evaluate(() => {
      const D = window.__dyn;
      // 乱数を決まった並びにする（差出人の名前などが毎回同じになるように）
      window.__seed = s => { let a = s >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
      window.__clear = () => { document.querySelectorAll('#notes .note').forEach(n => { if (n._t) for (const k in n._t) clearTimeout(n._t[k]); n.remove(); }); document.querySelectorAll('#notes .tip-slot').forEach(n => n.remove()); window.__want = null; D.After.on = false; D.After.tok++; D.After.tip = null; const t = document.getElementById('tipCard'); if (t) t.hidden = true; document.body.classList.remove('tipcard'); D.Notify.items.length = 0; D.Notify.unread = 0; };
      D.Notify.meeting = true; D.Notify.held = [];
      window.__push = (k, text, o) => { D.Notify.held = []; window.__seed(k.length * 7919 + text.length); const n = D.makeNote(k, Object.assign({ text }, o || {})); if (o && o.grave) n.grave = true; n.meeting = true; if (k === 'art') { n.from = { name: 'ゆうやけ@お絵描き垢', handle: '@yuuyake_e', icon: true }; n.rel = ''; } if (k === 'collab') { n.from = Object.assign({}, n.from, { name: '同じ箱のメンバー', handle: '@member' }); n.rel = '同期'; } const me = document.getElementById('me'), my = me.classList.contains('myturn'); if (n.grave || k === 'company') me.classList.remove('myturn'); D.pushNote(n); if (my) me.classList.add('myturn'); };
      window.__stow = () => document.querySelectorAll('#notes .note.peek').forEach(n => { if (n._t) clearTimeout(n._t.peek); n.classList.remove('peek'); });
      window.__want = null;
      window.__ensure = () => { const t = document.getElementById('tipCard'); if (window.__want && (!t || t.hidden)) { const [a, m] = window.__want; window.__tip(a, m); return true; } return false; };
      window.__tip = (amt, msg) => { window.__want = [amt, msg]; const A = D.After; D.UI.mode = null; A.on = true; A.kind = 'pass'; A.tok++; A.tip = { name: 'ながいなまえのファン', amt, msg, done: false }; D.afterShow(); };
      window.__grab = () => {
        for (const a of document.getAnimations()) { try { a.finish(); } catch (e) { try { a.currentTime = 0; a.pause(); } catch (e2) {} } }
        const res = [], roots = ['notes', 'tipCard', 'inbox'].map(id => document.getElementById(id)).filter(e => e && !e.hidden);
        const one = (el, pseudo) => { const cs = getComputedStyle(el, pseudo || null), o = {}; for (let i = 0; i < cs.length; i++) { const p = cs[i]; if (p.startsWith('--') || /^(perspective-origin|transform-origin|inline-size|block-size)$/.test(p)) continue; o[p] = cs.getPropertyValue(p); } return o; };
        for (const root of roots) for (const el of [root, ...root.querySelectorAll('*')]) {
          if (el.tagName === 'WBR' || (el.tagName === 'SPAN' && el.classList.contains('ph'))) continue;      // 文の区切りの印は、入るタイミングが毎回そろわない（見た目には出ない）
          let key = '', e = el; const parts = [];
          while (e && e !== document.body) { const i = e.parentElement ? [...e.parentElement.children].filter(c => c.tagName !== 'WBR' && !(c.tagName === 'SPAN' && c.classList.contains('ph'))).indexOf(e) : 0; parts.unshift(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).sort().join('.') : '') + '[' + i + ']'); if (e.id) break; e = e.parentElement; }
          key = parts.join(' > ');
          const r = el.getBoundingClientRect(), rr = root.getBoundingClientRect(), isRoot = el === root;
          const item = { key, rect: (isRoot ? [r.width, r.height] : !r.width && !r.height ? [0, 0, 0, 0] : [r.left - rr.left, r.top - rr.top, r.width, r.height]).map(v => Math.round(v * 10) / 10), cs: one(el) };
          if (el.tagName === 'IMG' && el.classList.contains('ph')) delete item.cs['background-image'];      /* 仮の顔の色は、席に座った相手しだいで毎回変わる */
          if (isRoot) for (const p of ['top', 'bottom', 'left', 'right', 'inset-block-start', 'inset-block-end', 'inset-inline-start', 'inset-inline-end', 'width', 'height']) delete item.cs[p];
          for (const ps of ['::before', '::after']) { const c = getComputedStyle(el, ps).content; if (c && c !== 'none' && c !== 'normal') item[ps] = one(el, ps); }
          res.push(item);
        }
        return res;
      };
    });
    const snap = async (name, wait) => { await page.waitForTimeout(wait == null ? 850 : wait); if (!/お礼のあと/.test(name) && await page.evaluate(() => window.__ensure())) { console.log('（投げ銭のカードを出し直した：' + name + '）'); await page.waitForTimeout(650); } out[`${w}x${h} ${name}`] = await page.evaluate(([open, tip, dark]) => { if (dark) document.documentElement.setAttribute('data-mood', 'dark'); else document.documentElement.removeAttribute('data-mood');      /* ゲームが革命中だと暗い配色に戻されるので、測る直前にそろえる */ if (open) document.querySelectorAll('#notes .note.grave').forEach(n => n.classList.remove('mini', 'more', 'quick', 'peek')); if (!tip) { const t = document.getElementById('tipCard'); if (t) t.hidden = true; document.body.classList.remove('tipcard'); } return window.__grab(); }, [/開いたまま/.test(name), /投げ銭|お礼/.test(name), /^dark /.test(name)]); };
    const ev = f => page.evaluate(f);
    const LONG = 'チーフマネージャーの郷田です。今月の数字について、長い話になります。まず登録者の伸び、次に同接、最後に来月の計画です。';
    for (const mood of ['light', 'dark']) {
      await ev(mood === 'dark' ? () => document.documentElement.setAttribute('data-mood', 'dark') : () => document.documentElement.removeAttribute('data-mood'));
      const P = mood + ' ';
      await ev(() => { __clear(); __push('tanto', 'ここは様子を見ましょう。強い企画は、次の話題まで取っておくのがよいと思います。'); }); await snap(P + '届いた直後・担当');
      await ev(() => { __clear(); __push('art', 'いつも見てます！今日の配信もたのしみです。'); }); await snap(P + '届いた直後・ファン');
      await ev(() => { __clear(); __push('tanto', 'ここは様子を見ましょう。'); __push('art', 'いつも見てます！今日の配信もたのしみです。'); __push('peak', '月間1位が続いています。来月も同じ水準を求めます。'); __push('sales', '営業の日比野です。案件のご相談が1件あります。'); __stow(); }); await snap(P + '収納された束');
      await ev(() => { const n = document.querySelector('#notes .note.mini:not(.stay)'); n.classList.add('reacted'); }); await snap(P + '束の1件に反応がついた');      // タップすると0.5秒で消えるので、印だけ付けて測る
      await page.evaluate(t => { __clear(); __push('nag', t, { grave: true }); }, LONG); await snap(P + '叱責・開いたまま');
      await ev(() => { __clear(); __push('company', '運営事務局です。今回の件について、確認したいことがあります。'); }); await snap(P + '運営・開いたまま');
      await ev(() => { document.querySelectorAll('#notes .note').forEach(n => { n.classList.add('mini', 'more'); n.classList.remove('quick'); }); __push('tanto', 'ここは様子を見ましょう。'); __stow(); }); await snap(P + '叱責を畳んだ束', 1400);
      // 開いたDM（畳んだものをタップして開いた状態）と、反応のボタンを押した直後
      await ev(() => { __clear(); __push('art', 'いつも見てます！今日の配信もたのしみです。前の配信の名場面を描いたので、見てもらえたらうれしいです。'); __stow(); document.querySelectorAll('#notes .note').forEach(n => { if (n._t) for (const k in n._t) clearTimeout(n._t[k]); n.classList.remove('mini', 'more', 'quick', 'peek'); n.classList.add('opened'); }); }); await snap(P + '開いたファンDM');
      await ev(() => { document.querySelector('#notes .sn-like').classList.add('on'); }); await snap(P + '開いたファンDM・いいね');
      await ev(() => { __clear(); __push('tanto', 'ここは様子を見ましょう。強い企画は、次の話題まで取っておくのがよいと思います。相手の出方を見てからでも遅くありません。'); __stow(); document.querySelectorAll('#notes .note').forEach(n => { if (n._t) for (const k in n._t) clearTimeout(n._t[k]); n.classList.remove('mini', 'more', 'quick', 'peek'); n.classList.add('opened'); }); }); await snap(P + '開いた担当DM');
      await ev(() => { const r = document.querySelector('#notes .ws-react'); r.classList.add('on'); r.querySelector('b').textContent = '1'; }); await snap(P + '開いた担当DM・了解');
      await ev(() => { __clear(); __push('micro', 'いまの投稿、数字は見ています。'); __push('collab', '同期コラボ、またやろう！'); __push('press', 'インタビューのお願いです'); __stow(); }); await snap(P + 'ひとこと・メンバー・取材の束');
      await ev(() => { __clear(); __push('micro', 'いまの投稿、数字は見ています。'); }); await snap(P + '届いた直後・ひとこと', 300);
      await ev(() => { __clear(); __push('company', '運営事務局です。確認したいことがあります。'); document.querySelectorAll('#notes .note').forEach(n => { n.classList.add('mini', 'more'); n.classList.remove('quick'); }); }); await snap(P + '運営を畳んだ', 1400);
      for (const amt of [200, 500, 1000, 5000, 10000]) { await page.evaluate(a => { __clear(); __tip(a, '初見です。いま来ました。次の投稿まで待ってます。いつも元気をもらっています。'); }, amt); await snap(P + '投げ銭 ' + amt); }
      await ev(() => { __push('tanto', 'ここは様子を見ましょう。'); __push('art', 'いつも見てます！'); __stow(); }); await snap(P + '投げ銭とDMの束');
      await ev(() => { window.__ensure(); window.__seed(5); window.__dyn.afterThanks(); window.__want = null; }); await snap(P + 'お礼のあと', 700);      // お礼の表示は1.5秒で消えるので、早めに測る
      await ev(() => { __clear(); __push('tanto', 'ここは様子を見ましょう。'); __push('art', 'いつも見てます！'); __push('peak', '月間1位が続いています。'); __push('company', '運営事務局です。確認したいことがあります。'); __stow(); document.getElementById('btnInbox').click(); }); await snap(P + '通知の一覧');
      await ev(() => { document.getElementById('btnInbox').click(); __clear(); });
    }
    await page.close();
  }
  await browser.close();
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const count = Object.values(out).reduce((a, v) => a + v.length, 0);
  if (MODE === 'save') { fs.writeFileSync(FILE, JSON.stringify(out)); console.log('記録した：状態', Object.keys(out).length, '／要素', count, '／ページのエラー', errors.length, errors.slice(0, 2)); return; }
  const base = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  let diffs = 0; const lines = [], all = [];
  for (const st of Object.keys(base)) {
    if (process.env.SIZES && !out[st]) continue;      // 画面の大きさをしぼって回したときは、撮った状態だけを比べる
    const A = base[st], B = out[st] || [];
    if (A.length !== B.length) { diffs++; const ka = new Set(A.map(x => x.key)), kb = new Set(B.map(x => x.key)); lines.push(`【${st}】要素の数が違う ${A.length} → ${B.length}\n   記録だけ: ${[...ka].filter(k => !kb.has(k)).slice(0, 4).join(' | ')}\n   今回だけ: ${[...kb].filter(k => !ka.has(k)).slice(0, 4).join(' | ')}`); continue; }
    for (let i = 0; i < A.length; i++) {
      const a = A[i], b = B[i];
      if (a.key !== b.key) { diffs++; if (lines.length < 40) lines.push(`【${st}】要素が違う\n   ${a.key}\n → ${b.key}`); continue; }
      if (a.rect.join() !== b.rect.join()) { diffs++; all.push([st, a.key, 'rect', '', a.rect.join(), b.rect.join()]); if (lines.length < 40) lines.push(`【${st}】位置・大きさ ${a.key.split(' > ').slice(-2).join(' > ')}：${a.rect} → ${b.rect}`); }
      for (const part of ['cs', '::before', '::after']) { const x = a[part] || {}, y = b[part] || {}; for (const p of new Set([...Object.keys(x), ...Object.keys(y)])) if (x[p] !== y[p]) { diffs++; all.push([st, a.key, part, p, x[p], y[p]]); if (lines.length < 40) lines.push(`【${st}】${part === 'cs' ? '' : part + ' '}${p} ${a.key.split(' > ').slice(-2).join(' > ')}：${String(x[p]).slice(0, 60)} → ${String(y[p]).slice(0, 60)}`); } }
    }
  }
  if (process.env.DIFF) fs.writeFileSync(process.env.DIFF, JSON.stringify(all));
  console.log(lines.join('\n'));
  console.log('比べた：状態', Object.keys(base).length, '／要素', count, '／差', diffs, '／ページのエラー', errors.length, errors.slice(0, 2));
})();
