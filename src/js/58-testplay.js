// ================================================================
//  テストプレイ（動作確認用）：放っておくと早送りで勝手に進み、操作しているあいだは通常の速さで自分で遊べる
//  ・メニューの「テストプレイ」で入／切。設定は保存する（sns-daifugo:testplay）
//  ・入のとき、TEST_IDLE_MS のあいだ何も操作がなければ「早送り中」になる
//      自分の手番・ネタを回す場面は AI が選ぶ（UI.autoPick）。演出は TEST_SPEED 倍の時間で流す（50-flow.js の spd）
//      月次活動報告・始末書・契約更新の書類・ニュース記事は、少し見せてから自動で進める（契約は「更新する」）
//      終わりの画面・遊び方・メニュー・題名画面では何もしない
//  ・画面に触る／キーを押すと、その場で通常の速さに戻る（その操作はふつうの操作として効く）
// ================================================================
const TEST_IDLE_MS = 4000, TEST_SPEED = 0.22, TEST_PEEK_MS = 1400;
const TestPlay = { on: !!store.get('testplay', false), idle: false, last: Date.now(), seen: {}, badge: null };
function testBadge() {
  if (!TestPlay.badge) {
    const b = document.createElement('div');
    b.id = 'testBadge'; b.setAttribute('aria-live', 'polite');
    document.body.append(b); TestPlay.badge = b;
  }
  const b = TestPlay.badge;
  b.hidden = !TestPlay.on;
  b.classList.toggle('ff', TestPlay.idle);
  b.textContent = TestPlay.idle ? '▶▶ 早送り中（触ると通常の速さ）' : 'テストプレイ（放置で早送り）';
}
function testSetIdle(v) {
  if (TestPlay.idle === v) return;
  TestPlay.idle = v; TestPlay.seen = {};
  window.__autoHuman = v;
  testBadge();
}
function testSet(on) {
  TestPlay.on = !!on; store.set('testplay', TestPlay.on);
  TestPlay.last = Date.now();
  if (!on) testSetIdle(false);
  testBadge();
  const m = $('mTest'); if (m) m.textContent = `テストプレイ（放置で早送り）：${TestPlay.on ? 'オン' : 'オフ'}`;
}
// ある場面が TEST_PEEK_MS のあいだ出ていたら true（少し見せてから進めるため）
function testRipe(key) {
  const now = Date.now();
  if (!TestPlay.seen[key]) { TestPlay.seen = { [key]: now }; return false; }
  return now - TestPlay.seen[key] >= TEST_PEEK_MS;
}
function testTick() {
  if (!TestPlay.on) return;
  const shown = id => { const e = $(id); return !!e && !e.hidden; };
  // 何もしない場面
  if (shown('gameover') || shown('helpScreen') || shown('menuScreen') || shown('rulesScreen') || !Flow.inGame) { TestPlay.last = Date.now(); if (TestPlay.idle) testSetIdle(false); return; }
  if (!TestPlay.idle) { if (Date.now() - TestPlay.last >= TEST_IDLE_MS) testSetIdle(true); else return; }
  // 書類・記事は、少し見せてから進める
  if (shown('news')) { if (testRipe('news')) { const l = $('news'); if (l.onclick) l.onclick(); } return; }
  for (const [id, doc, btn, pick] of [['contract', 'conDoc', 'btnContract', '.sh-plan[data-v="1"]'], ['shimatsu', 'shimDoc', 'btnShimatsu', '.sh-plan']]) {
    if (!shown(id)) continue;
    if (testRipe(id)) {
      const d = $(doc), p = d.querySelector(pick), st = d.querySelector('.rp-mystamp:not(.on)');
      if (p && !d.querySelector('.sh-plan.on')) p.click();
      else if (st) st.click();
      else if (!$(btn).disabled) $(btn).click();
    }
    return;
  }
  if (shown('chronicle')) { if (testRipe('chronicle')) $('btnNextGen').click(); return; }
  // 自分の番・ネタを回す場面：AI が選ぶ
  if (UI.finish && UI.autoPick) { const f = UI.finish, pick = UI.autoPick; UI.autoPick = null; let ch = null; try { ch = pick(); } catch (e) { ch = null; } if (UI.finish === f) f(ch); }
}
function testBoot() {
  const wake = () => { TestPlay.last = Date.now(); if (TestPlay.idle) testSetIdle(false); };
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) document.addEventListener(ev, e => { if (e.isTrusted !== false) wake(); }, { capture: true, passive: true });
  setInterval(testTick, 350);
  const m = $('mTest'); if (m) m.onclick = () => testSet(!TestPlay.on);
  testSet(TestPlay.on);
}
