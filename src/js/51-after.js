// ================================================================
//  配信のあと：自分が先に上がった（または覇権から落ちた）あと、ほかの人の勝負を眺めている時間
//  ・事務所の人からDMが届く（1位なら郷田の次の要求、落ちたら佐伯の励ましと運営の事務連絡）
//  ・視聴者から「おつかれさま」の投げ銭が届く。操作パネルの「お礼を言う」を押すと、登録者が少し増えてコメント欄が沸く
//  勝ち負け（順位・勢い）には影響しない。数は月に AFTER_MAX 回まで
// ================================================================
const AFTER_MAX = 8;
const After = { on: false, tok: 0, tip: null, n: 0, thanked: 0, kind: '', timers: new Set() };
// 投げ銭まわりの予約（タイマー）は、かならずここを通す：仕掛けたときの回（After.tok）がもう終わっていたら、何もしない。
// 回が変わるとき（始める・止める）には、残っている予約をまとめて止める（古い予約が、新しく出たカードを消したり入れ替えたりしないように）
function afterLater(ms, fn) {
  const tok = After.tok;
  const id = setTimeout(() => { After.timers.delete(id); if (tok === After.tok) fn(); }, ms);
  After.timers.add(id);
  return id;
}
function afterNewRound() { for (const id of After.timers) clearTimeout(id); After.timers.clear(); return ++After.tok; }
const AFTER_DM = {
  top: [
    ['peak', ['先に締めましたね。残りのメンバーの配信を見ておいてください。来月の相手です。', '1位は確認しました。待っている間に、来月の企画を1本考えてください。', '締めるのが早かった。合格です。次は内容でも差をつけてください。',
      '余った時間は休憩ではありません。今月の反省を3行で送ってください。', '上が配信を見ていました。「来月も」とのことです。', '1位の人には、待ち時間にも仕事があります。ファンへのお礼を済ませてください。',
      '早く終わったぶん、ほかの人の締め方を見て学んでください。あなたにもまだ伸びしろがあります。', '悪くない月でした。あなたに「悪くない」で終わってほしくはありません。', '今月の勝ち方を、来月は再現ではなく更新してください。']],
    ['tanto', ['おつかれさまでした！ 最後まで危なげなかったです。', '1位です！ 裏で小さく拍手しました。', '投げ銭が来ています。お礼を言ってあげてください。', '今日はゆっくり休んでくださいね。郷田さんには私から報告します。',
      '締めの一言、よかったです。切り抜かれると思います。', 'お水を飲んでください。配信のあとは喉が乾いています。', 'ここからは見ているだけで大丈夫です。おつかれさまでした。']],
    ['sales', ['1位おめでとうございます！ さっそく先方に報告しました！', '今月の結果、営業資料の1ページ目に載せますね！', '先方が配信を見てたそうです！ 「次の案件もぜひ」と！', 'この勢いなら、来月は案件を2本入れられます！',
      '祝賀の会食、押さえておきますね！', 'いまの1位で、見積もりが1つ上のプランになりました！']],
  ],
  mid: [
    ['tanto', ['おつかれさまでした。今月はこれで十分です。', '上がれましたね。残りは見ているだけで大丈夫です。', '悪くない順位です。来月はもう一つ上を狙いましょう。', '投げ銭が届いています。待っているあいだに、お礼をどうぞ。',
      '今月の配信、後半がよかったです。メモしておきます。', 'ほかの人の出し方、見ておくと来月の参考になりますよ。', '無事に終わってほっとしました。', '順位が出るまで、もう少しです。お茶でも飲んでいてください。']],
    ['sales', ['お疲れさまです！ 来月の案件の資料、送っておきますね！', '配信見てました！ 先方にも切り抜きを送っておきます！', '今月もありがとうございました！ 来月もよろしくお願いします！', '待ち時間にすみません！ アンケートに1件だけ答えてもらえますか！',
      '配信おつかれさまでした！ いい締めでしたね！ 途中からしか見てないですけど！']],
  ],
  fall: [
    ['tanto', ['……おつかれさまでした。今月のことは、今月で終わりにしましょう。', '落ちてしまいましたね……。でも、見てくれている人はいます。', '投げ銭が来ています。こういうときに残ってくれる人を、大事にしましょう。', '郷田さんには私から話します。今日はコメントを読んで休んでください。',
      '来月、取り返しましょう。予定は私が組み直します。', '1位を守るのは、取るより難しいんです。自分を責めないでくださいね。']],
    ['company', ['今月の順位を記録しました。', '配信枠の割り当てを、来月から変更します。', '看板の表記を、公式サイトから一時的に外します。', '今月の結果について、後日ヒアリングを行います。']],
    ['peak', ['……見ていました。話は来月の頭にします。', '落ちた月に何を学ぶかで、次が決まります。残りの配信を最後まで見てください。', '期待は取り下げていません。それだけ伝えておきます。']],
  ],
};
const AFTER_TIPS = {
  top: ['1位おめでとう！', '最後の締め、鳥肌でした', '今月も最高でした', 'おつかれさま！おいしいもの食べて', '覇権！覇権！', '見届けました', 'これで来月もがんばれる', 'お祝いです', '強すぎて笑った', '今月のMVP', '看板の配信だった', '勝ち方がきれい'],
  mid: ['おつかれさま！', '上がれてよかった', '今月も楽しかった', 'また来月も見に来ます', 'ゆっくり休んでね', 'ナイスファイト', '今日の配信すきだった', 'おつかれの一杯にどうぞ', '最後までいい配信でした', '来月も期待してます'],
  fall: ['元気出して', '来月は取り返そう', '落ちても推しです', '泣かないで', 'ずっと見てるからね', 'ごはん代にして', 'また1位の景色を見せてください', 'こういう月もあるよ', '今日はあったかくして寝て', '離れないから安心して'],
};
AFTER_TIPS.top.push('初見です。切り抜きから来ました。1位の配信、最後まで見られてよかった！', '仕事終わりに間に合いました。締めの瞬間に立ち会えて幸せです。', 'デビューから見てます。今日の勝ち方、いちばん好きかもしれない。', '少ないですが、お祝いの気持ちです。おいしいもの食べてください。',
  '友達に布教してたら、ちょうど1位を取るところでした。ありがとう。', '今月つらかったけど、この配信で元気が出ました。');
AFTER_TIPS.mid.push('最後までおつかれさまでした。順位より、楽しそうだったのがうれしい。', '今日はじめて最後まで見られました。また来ます。', '途中の雑談がいちばん好きでした。これはそのお礼です。', '少ないですが、飲み物代にしてください。おつかれさま。',
  'いつも元気をもらってます。来月も応援します。', '初めて投げます。緊張してます。配信たのしかったです。');
AFTER_TIPS.fall.push('落ちても、見に来る理由は変わりません。おつかれさまでした。', '1位じゃなくても推しです。今日はゆっくり寝てください。', 'くやしい月でしたね。来月、いちばん前で待ってます。', '少ないですが、あったかいものでも食べてください。',
  '勝っても負けても配信が好きです。それだけ伝えたくて。', '今日の顔、ちゃんと見てました。無理しないでね。');
const AFTER_THANKED = ['読まれた！！', 'お礼きた', '反応もらえた、生きててよかった', '名前呼ばれた…', '認知された', '{n}やさしい', 'お礼助かる', 'いまの聞いた？？', 'うらやましい', '自分も投げよ', 'ちゃんと読んでくれるの好き', 'お礼のためだけに生きてる', '神対応', 'スクショした'];

// 'pass' は、パスしてから次の自分の番が来るまで。それ以外は、上がったあと
const afterLive = () => After.on && game && !game.finished && Flow.inGame && !Flow.skip && (After.kind === 'pass' ? game.active[0] && UI.mode !== 'play' : !game.active[0]);
// kind：'top'（1位で上がった）／'mid'（2位以下で上がった）／'fall'（覇権から落ちた）
function afterStart(kind) {
  if (!game || game.finished || !AFTER_DM[kind] || !spd()) return;
  afterNewRound();
  Object.assign(After, { on: true, tip: null, n: 0, thanked: 0, kind });
  const k = Math.max(0.5, spd() || 1);
  // DM：2〜3通を間をあけて。圧の月（覇権キープ・卒業の危機）は 39-pressure.js が郷田の連絡を出すので、ここでは郷田を重ねない
  let at = 2600;
  for (const [nk, list] of AFTER_DM[kind]) {
    if (nk === 'peak' && (Pressure.peak || Pressure.on)) continue;
    if (nk === 'sales' && Math.random() < 0.4) continue;
    const text = pickOf(list);
    afterLater(at * k, () => { if (afterLive() && notifyActive()) pushNote(makeNote(nk, { text, noHello: true })); });
    at += 6500 + Math.random() * 3000;
  }
  afterLater(3800 * k, afterNextTip);
}
function afterNextTip() {
  if (!afterLive()) { afterHide(); return; }
  if (After.n >= AFTER_MAX) { After.tip = null; afterShow(); return; }
  const h = seats[0];
  const stage = clamp(ownerStage(Object.assign({}, h, { followers: curFollowers(h) })) || 1, 1, 5);
  const list = TIP_AMOUNTS[stage] || TIP_AMOUNTS[1];
  const amt = list[Math.floor(Math.random() * list.length)] || 300;
  const tip = { name: chatFanName(), amt, msg: chatPick(AFTER_TIPS[After.kind] || AFTER_TIPS.mid), done: false };
  After.tip = tip; After.n++; if (After.kind === 'pass') After.passN++;
  statsTip(h, tip.name, amt, tip.msg);
  chatAdd(`<span class="lc-th"><b>${esc(tip.name)}</b><i>¥${amt.toLocaleString('en-US')}</i><small>→ ${esc(chatNick(h))}</small></span><span class="lc-tm">${esc(tip.msg)}</span>`, 'tip t' + tipTier(amt));
  afterShow();
  // お礼を言わないまま時間がたつと、次の投げ銭に入れ替わる
  afterLater((7500 + Math.random() * 2500) * Math.max(0.5, spd() || 1), () => { if (After.tip === tip) afterNextTip(); });
}
// 届いた投げ銭をカードで出す（操作パネルのすぐ上）。色は金額の段、中に名前・金額・メッセージと「お礼を言う」
function afterCard() {
  let el = $('tipCard');
  if (!el) { el = document.createElement('div'); el.id = 'tipCard'; el.hidden = true; $('dock').parentElement.append(el); 
    // 押した瞬間（pointerdown）に反応させる。click だけだと、カードがせり上がる途中や位置が動いた瞬間に押したとき、押し始めと離した場所がずれて取りこぼす
    const hit = e => { if (e.target.closest && e.target.closest('.tc-btn')) { e.preventDefault(); afterThanks(); } };
    el.addEventListener('pointerdown', hit);
    el.addEventListener('click', hit);
  }
  return el;
}
function afterShow() {
  const el = afterCard(), t = After.tip;
  $('btnThanks').hidden = true;
  if (!afterLive() || !t) { el.hidden = true; document.body.classList.remove('tipcard'); return; }
  if (t.done) return;
  el.className = 't' + tipTier(t.amt);
  el.innerHTML = `<div class="tc-head">${typeof fanPicURL === 'function' && fanPicURL(t.name) ? `<img class="tc-ava pic" src="${fanPicURL(t.name)}" alt="">` : `<span class="tc-ava">${esc([...t.name][0] || '?')}</span>`}<span class="tc-name">${esc(t.name)}</span><span class="tc-amt">¥${t.amt.toLocaleString('en-US')}</span></div>`
    + `<div class="tc-msg">${esc(t.msg)}</div><button class="tc-btn" type="button">お礼を言う</button>`;
  // 操作パネルのすぐ上に置く（飛んでくる演出より手前に出したいので、パネルの中ではなく盤面の直下に置いて位置を合わせる）
  const host = el.parentElement.getBoundingClientRect(), m = $('me').getBoundingClientRect();
  el.style.left = Math.round(m.left - host.left + m.width / 2) + 'px';
  el.style.bottom = Math.round(host.bottom - m.top + 10) + 'px';
  el.style.width = Math.round(Math.min(360, m.width)) + 'px';
  el.hidden = false; document.body.classList.add('tipcard');
  el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  if (typeof noteCollapseAll === 'function') noteCollapseAll();             // 投げ銭のカードとDMは、同時に大きく出さない
  if (typeof tipFit === 'function') { tipFit(); requestAnimationFrame(tipFit); afterLater(420, tipFit); }      // DMの束がカードに重ならないように。せり上がる動きが終わってからも測り直す
}
function afterHide() { After.tip = null; const b = $('btnThanks'); if (b) b.hidden = true; const el = $('tipCard'); if (el) el.hidden = true; document.body.classList.remove('tipcard'); if (typeof tipFit === 'function') tipFit(); }
function afterThanks() {
  const t = After.tip;
  if (!t || t.done || !afterLive()) return;
  t.done = true; After.thanked++;
  const h = seats[0], tier = tipTier(t.amt);
  const gain = Math.round(curFollowers(h) * 0.0006 * tier + 150 * tier * (1 + Math.random()));
  Fol.month[h.id] = (Fol.month[h.id] || 0) + gain;
  setFolNum(folHolder(0), curFollowers(h), true);
  floatFol(0, gain, 'お礼');
  Sound.play('chime');
  const ct = Chat.tok;
  const said = After.kind === 'foul' ? AFTER_THANKED_FOUL : AFTER_THANKED;
  chatAdd(`<b>${esc(t.name)}</b>${esc(chatPick(said).replace(/\{n\}/g, chatCall(h)))}`);
  for (let i = 0; i < 2; i++) setTimeout(() => { if (ct === Chat.tok) chatAdd(`<b>${esc(chatFanName())}</b>${esc(chatPick(said).replace(/\{n\}/g, chatCall(h)))}`); }, 260 + i * 340);
  const el = afterCard();
  juiceThanks(el.querySelector('.tc-btn') || el);
  el.classList.add('thanked');
  el.querySelector('.tc-btn').outerHTML = `<div class="tc-done">ありがとう！<span>登録者 +${fmtCount(gain)}</span></div>`;
  if (typeof tipFit === 'function') tipFit();      // カードの高さが変わるので、DMの束の位置を合わせ直す
  afterLater(1500, () => { if (After.tip === t) { el.hidden = true; document.body.classList.remove('tipcard'); if (typeof tipFit === 'function') tipFit(); } });
  afterLater((2400 + Math.random() * 1800) * Math.max(0.5, spd() || 1), afterNextTip);
}
// パスして見ている時間：投げ銭が1つ届き、お礼を言える。次の自分の番が来たら片付ける（月に AFTER_PASS_MAX 回まで）
const AFTER_PASS_MAX = 12;
AFTER_TIPS.pass = ['出番待ってます', '見てるだけの時間も好き', 'いまのうちに水分とって', '待ってるあいだにどうぞ', '次の投稿たのしみ', '黙ってる顔もいい', 'ここは我慢だね', '流れが来るまで応援', '雑談してくれてもいいよ', '次で取り返そう',
  '見守り代です', 'じっくりいこう', 'あせらないで', 'いまは力をためるとき', '静かな時間もすき', '出番まで支えます', '次の一言、楽しみにしてる', '相手が強いだけ。気にしないで', 'ゆっくりでいいよ', 'ここから巻き返すの知ってる',
  '初見です。いま来ました。次の投稿まで待ってます。', '仕事の休憩中に見てます。黙ってる時間も癒やしです。', '待ち時間にこっそり。いつも元気もらってます。', '流れが悪いときこそ投げます。次で取り返して。'];
function afterPassStart() {
  if (!game || game.finished || !spd() || Flow.skip || !Flow.inGame || !game.active[0] || !game.field.top) return;
  if (After.on && After.kind !== 'pass') return;
  if (After.passGen !== dyn.gen) { After.passGen = dyn.gen; After.passN = 0; }
  if (After.passN >= AFTER_PASS_MAX || (After.on && After.tip && !After.tip.done)) return;
  afterNewRound();
  Object.assign(After, { on: true, tip: null, n: 0, kind: 'pass' });
  afterLater(420 * Math.max(0.5, spd() || 1), afterNextTip);
}
function afterPassStop() { if (After.on && After.kind === 'pass') afterStop(); }
function afterStop() { After.on = false; afterNewRound(); afterHide(); }
