// ================================================================
//  手ざわりの演出：操作したときに返ってくる小さな粒・輪・はずみ
//  ・画面いちばん手前の #juice に、短命の要素を Web Animations で飛ばす（終わったら消す。たまらない）
//  ・色はトークン（--pink など）から読む。動きを減らす設定・早送り中は何も出さない
// ================================================================
const Juice = { host: null, live: 0, MAX: 140 };
const juiceOn = () => !REDUCED_MOTION && !(typeof Flow !== 'undefined' && Flow.skip) && !window.__ff;
const tokenColor = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || 'currentColor';
const juicePalette = names => names.map(tokenColor);
function juiceHost() {
  if (!Juice.host) { const el = document.createElement('div'); el.id = 'juice'; el.setAttribute('aria-hidden', 'true'); document.body.append(el); Juice.host = el; }
  return Juice.host;
}
function juiceCenter(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; }
function juiceSpawn(cls, x, y, frames, opt, text) {
  if (Juice.live >= Juice.MAX) return null;
  const p = document.createElement('i');
  p.className = 'jz ' + cls;
  if (text) p.textContent = text;
  p.style.left = x + 'px'; p.style.top = y + 'px';
  juiceHost().append(p); Juice.live++;
  const a = p.animate(frames, Object.assign({ fill: 'forwards', easing: 'cubic-bezier(.15,.8,.3,1)' }, opt));
  const done = () => { p.remove(); Juice.live--; };
  a.onfinish = done; a.oncancel = done;
  return p;
}
// 粒がはじける。o：n（数）・colors（トークン名）・r（飛ぶ距離）・up（上向きの偏り 0〜1）・shapes（'dot' 'bar' 'heart' 'star'）・grav（落ちる量）
function fxBurst(x, y, o = {}) {
  if (!juiceOn()) return;
  const n = o.n || 12, cols = juicePalette(o.colors || ['--pink', '--violet', '--blue']), R = o.r || 70, shapes = o.shapes || ['dot', 'bar'];
  for (let i = 0; i < n; i++) {
    const ang = (o.up ? -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * (1.15 - o.up * 0.6) : Math.random() * Math.PI * 2);
    const d = R * (0.45 + Math.random() * 0.75), dx = Math.cos(ang) * d, dy = Math.sin(ang) * d, g = (o.grav == null ? 26 : o.grav) * (0.6 + Math.random());
    const sh = shapes[i % shapes.length], rot = (Math.random() - 0.5) * 540, sc = 0.7 + Math.random() * 0.8;
    const p = juiceSpawn('jz-' + sh, x, y, [
      { transform: `translate(-50%,-50%) translate(0,0) rotate(0deg) scale(${sc * 0.4})`, opacity: 1 },
      { transform: `translate(-50%,-50%) translate(${dx * 0.8}px,${dy * 0.8}px) rotate(${rot * 0.7}deg) scale(${sc})`, opacity: 1, offset: 0.55 },
      { transform: `translate(-50%,-50%) translate(${dx}px,${dy + g}px) rotate(${rot}deg) scale(${sc * 0.5})`, opacity: 0 },
    ], { duration: (o.ms || 620) * (0.75 + Math.random() * 0.5), delay: Math.random() * 60 }, sh === 'heart' ? '♥' : sh === 'star' ? '★' : '');
    if (p) p.style.color = p.style.background = cols[i % cols.length], (sh === 'heart' || sh === 'star') && (p.style.background = 'none');
  }
}
// 輪がひろがる
function fxRing(x, y, o = {}) {
  if (!juiceOn()) return;
  const p = juiceSpawn('jz-ring', x, y, [
    { transform: 'translate(-50%,-50%) scale(0.2)', opacity: 0.9 },
    { transform: `translate(-50%,-50%) scale(${o.scale || 1})`, opacity: 0 },
  ], { duration: o.ms || 460, easing: 'cubic-bezier(.1,.7,.3,1)' });
  if (p) { p.style.width = p.style.height = (o.size || 90) + 'px'; p.style.borderColor = tokenColor(o.color || '--pink'); }
}
// 要素をはずませる（位置決めの transform とぶつからないよう、個別の scale / translate で動かす）
function fxPop(el, o = {}) {
  if (!el || !juiceOn() || !el.animate) return;
  const k = o.k || 1.1;
  el.animate([{ scale: '1' }, { scale: String(k) , offset: 0.35 }, { scale: String(1 - (k - 1) * 0.35), offset: 0.7 }, { scale: '1' }], { duration: o.ms || 260, easing: 'cubic-bezier(.2,.9,.3,1)' });
}
function fxSquash(el) {
  if (!el || !juiceOn() || !el.animate) return;
  el.animate([{ scale: '1 1' }, { scale: '0.94 0.9', offset: 0.3 }, { scale: '1.04 1.06', offset: 0.65 }, { scale: '1 1' }], { duration: 240, easing: 'ease-out' });
}
// 紙ふぶき（上から降る）。1位で上がったときなど
function fxConfetti(o = {}) {
  if (!juiceOn()) return;
  const cols = juicePalette(o.colors || ['--pink', '--violet', '--blue', '--green', '--tip-3']), n = o.n || 60, W = innerWidth, H = innerHeight;
  for (let i = 0; i < n; i++) {
    const x = Math.random() * W, drift = (Math.random() - 0.5) * 160, rot = (Math.random() - 0.5) * 1080, sc = 0.7 + Math.random() * 0.9;
    const p = juiceSpawn(i % 3 ? 'jz-bar' : 'jz-dot', x, -12, [
      { transform: `translate(-50%,-50%) translate(0,0) rotate(0deg) scale(${sc})`, opacity: 1 },
      { transform: `translate(-50%,-50%) translate(${drift}px,${H * (0.55 + Math.random() * 0.4)}px) rotate(${rot}deg) scale(${sc})`, opacity: 1, offset: 0.85 },
      { transform: `translate(-50%,-50%) translate(${drift * 1.1}px,${H * 1.02}px) rotate(${rot * 1.1}deg) scale(${sc})`, opacity: 0 },
    ], { duration: 1500 + Math.random() * 1300, delay: Math.random() * (o.spread || 500), easing: 'cubic-bezier(.3,.2,.6,1)' });
    if (p) p.style.background = cols[i % cols.length];
  }
}

// ---------- どこでも効く：ボタンを押したときのはずみと波紋 ----------
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('.btn, .tc-btn, .icon-btn, .seg label');
  if (!b || b.disabled || !juiceOn()) return;
  fxSquash(b);
  fxRing(e.clientX, e.clientY, { size: 46, scale: 1.4, ms: 380, color: b.classList.contains('btn-primary') || b.classList.contains('tc-btn') ? '--pink' : '--violet' });
}, { passive: true });

// ---------- 操作ごとの演出（呼ぶ側は 1 行で済むように） ----------
// 札を選んだ／外した
function juiceSelect(ce, on) {
  if (!ce || !ce.el) return;
  const face = ce.el.querySelector('.cf.front');
  if (on) { fxPop(face, { k: 1.09, ms: 220 }); const [x, y, r] = juiceCenter(ce.el); fxBurst(x, r.top + 6, { n: 5, r: 26, up: 0.8, grav: 4, ms: 380, colors: ['--blue', '--violet'], shapes: ['dot'] }); }
  else fxPop(face, { k: 0.95, ms: 160 });
}
// 自分が「投稿」を押した
function juicePost(btn) {
  const [x, y] = juiceCenter(btn);
  fxBurst(x, y, { n: 14, r: 64, up: 0.55, colors: ['--pink', '--violet', '--blue'], shapes: ['dot', 'bar', 'star'] });
}
// 自分の投稿がタイムラインに載った
function juiceLanded(postEl, strong) {
  if (!postEl) return;
  fxPop(postEl, { k: strong ? 1.045 : 1.025, ms: strong ? 360 : 280 });
  const r = postEl.getBoundingClientRect();
  fxRing(r.left + 28, r.top + 28, { size: 70, scale: strong ? 2.4 : 1.6, ms: 520, color: '--pink' });
  fxBurst(r.left + r.width * 0.3, r.top + r.height * 0.5, { n: strong ? 16 : 8, r: strong ? 90 : 56, up: 0.5, colors: ['--pink', '--red', '--violet'], shapes: ['heart', 'dot'] });
}
// パスした
function juicePass(btn) { const [x, y] = juiceCenter(btn); fxBurst(x, y, { n: 6, r: 34, up: 0.7, grav: 10, ms: 420, colors: ['--violet', '--blue'], shapes: ['dot'] }); }
// 自分が場を流した
function juiceClear(el) { if (!el) return; const [x, y] = juiceCenter(el); fxRing(x, y, { size: 120, scale: 2.6, ms: 620, color: '--violet' }); fxBurst(x, y, { n: 18, r: 120, colors: ['--violet', '--blue', '--green'], shapes: ['bar', 'dot', 'star'] }); }
// 自分が上がった
function juiceFinish(pos) { if (pos === 1) { fxConfetti({ n: 90 }); setTimeout(() => fxConfetti({ n: 50, spread: 300 }), 600); } else fxConfetti({ n: 26, spread: 300 }); }
// 投げ銭にお礼を言った
function juiceThanks(el) { if (!el) return; const [x, y] = juiceCenter(el); fxRing(x, y, { size: 80, scale: 2.2, color: '--pink' }); fxBurst(x, y, { n: 20, r: 110, up: 0.45, grav: 34, ms: 820, colors: ['--pink', '--red', '--tip-3'], shapes: ['heart', 'heart', 'star'] }); }
// 自分の番が来た：手札が端から順にぴょこっとする
function juiceTurn(cards) {
  if (!juiceOn() || !cards) return;
  cards.forEach((c, i) => { const f = c.el && c.el.querySelector('.cf.front'); if (f && f.animate) f.animate([{ translate: '0 0' }, { translate: '0 -9px', offset: 0.4 }, { translate: '0 0' }], { duration: 300, delay: i * 28, easing: 'cubic-bezier(.2,.9,.3,1)' }); });
}
