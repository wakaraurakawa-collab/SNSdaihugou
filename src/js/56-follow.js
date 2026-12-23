// ================================================================
//  フォロー：メンバーのプロフィール（窓）の「フォロー」を押せる
//  ごっこ遊びの小道具で、勝ち負けには関わらない。押すと「フォロー中」になり、コメント欄が少し反応し、
//  相手がフォローを返してくれることがある（DMが1通届き、ボタンが「相互」になる）。もう一度押すと外れる
//  だれをフォローしているかは dyn.follows（ハンドル → { back }）に持ち、月末の保存に乗る（古い保存にはなくてよい）
// ================================================================
const FOLLOW_BACK = [
  'フォローありがとう！ こっちからも押しておいたよ。', '同じ箱どうし、よろしくね。フォロー返しました。', 'あ、フォロー来てる。返しておくね。', 'フォローうれしい。今度コラボしよう。',
  'フォロー返したよ。でも順位は譲らないからね。', '通知で二度見した。よろしく！', 'ありがと！ 配信かぶったら見に行くね。', 'フォローどうも。負けないよ。',
  '同期にフォローされるの、ちょっと照れる。返しました。', 'よろしくお願いします。切り抜き、こっそり見てます。', '相互になったね。タイムラインで会おう。', 'フォローありがとう。次の話題はもらうけどね。',
];
CHAT.follow = ['あ、{n}フォローした', '{n}とつながった', 'フォローしてて草', '箱内フォロー助かる', 'てぇてぇ', '相互になれ', 'フォロー返し待ち', 'いま押したの見えた', '仲良しか？', 'ライバルをフォローする余裕', '{n}も喜ぶ', 'これは相互の流れ'];
CHAT.unfollow = ['え、{n}外した？', 'フォロー外してて草', '不仲か？', 'いま外したの見えた', '{n}泣いちゃう', 'そっと外すな'];
const Follow = { asked: {} };
function followSet() { return dyn ? (dyn.follows || (dyn.follows = {})) : {}; }
function followLabel(k) { const f = followSet()[k]; return f ? (f.back ? '相互' : 'フォロー中') : 'フォロー'; }
function followBtnHTML(h) {
  const on = !!followSet()[h.handle];
  return `<button class="w-follow${on ? ' on' : ''}" type="button" data-h="${esc(h.handle)}" aria-pressed="${on}" aria-label="${esc(h.name)}をフォロー">${followLabel(h.handle)}</button>`;
}
function followPaint() {
  document.querySelectorAll('.w-follow').forEach(b => { const on = !!followSet()[b.dataset.h]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = followLabel(b.dataset.h); });
}
function followToggle(k) {
  if (!dyn) return;
  const F = followSet(), on = !F[k], h = (typeof seats !== 'undefined' ? seats : []).find(x => x && x.handle === k);
  if (on) F[k] = { back: false }; else delete F[k];
  followPaint();
  Sound.resume(); Sound.play('select');
  if (!h) return;
  chatBurst(on ? 'follow' : 'unfollow', h, on ? 2 : 1);
  if (!on || Follow.asked[k] || Math.random() > 0.8) return;
  Follow.asked[k] = true;                         // フォロー返しは、ひとりにつき一度だけ
  const gen = dyn.gen;
  setTimeout(() => {
    if (!dyn || dyn.gen !== gen || !followSet()[k]) return;
    followSet()[k].back = true;
    const n = makeNote('dm', { text: pickOf(FOLLOW_BACK) });
    n.from = h; n.quiet = true;
    pushNote(n);
    followPaint();
  }, (2200 + Math.random() * 2600) * Math.max(0.4, spd() || 1));
}
if (typeof document !== 'undefined') document.addEventListener('click', e => {
  const b = e.target && e.target.closest ? e.target.closest('.w-follow') : null;
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  followToggle(b.dataset.h);
});
