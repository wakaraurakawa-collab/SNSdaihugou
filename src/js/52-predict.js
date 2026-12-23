// ================================================================
//  予想：自分がパスしたあと、事務所の人が「この話題、誰が取ると思いますか」と聞いてくる
//  ・答えは相手の窓を押すだけ（答えなくてもいい。何も言われない）
//  ・当たり外れは言葉が返るだけ。順位・勢い・登録者には関係しない
//  ・聞き手はふだん郷田（厳しい人。続けて当てると褒め方が変わっていく）。卒業が迫った月は佐伯
//  ・聞かれるのは月に PREDICT_MAX 回まで。デビュー月は聞かない（佐伯が付きっきりなので）
//  記録は dyn.predict（streak＝続けて当てた数、month＝今月の的中、last＝先月の的中、asked＝これまでに聞かれた数）
// ================================================================
// 「答える暇がない」ので、いまは止めてある（PREDICT_ON を true にすると戻る）
const PREDICT_ON = false;
const PREDICT_MAX = 3;
const Predict = { open: null, asked: 0 };
const PREDICT_Q = {
  chief: ['この話題、誰が取ると思いますか。', '流れを読んでください。この場、最後に残るのは誰ですか。', '出せないなら、見る番です。誰が取りますか。', '質問です。この話題をさらうのは誰でしょう。', '見ているだけでは困ります。誰が取るか、予想を。', 'いまの場、誰が持っていくと見ますか。'],
  tanto: ['誰が取ると思います？ 当たったら、ちょっと元気出ますよ。', '見ている時間ですね。この話題、誰が持っていくでしょう。', '気分転換に、予想してみませんか。誰が取ると思います？', 'この流れ、誰が取りそうですか。よければ教えてください。'],
};
// はじめの2回は、答え方が分かる言い方で聞く（通知は2行までなので短く）
const PREDICT_FIRST = { chief: 'この話題、誰が取ると思いますか。相手の窓を押して答えてください。', tanto: 'この話題、誰が取ると思います？ 相手の窓を押すと答えになります。' };
const PREDICT_HIT = {
  chief: [null,
    ['読めていますね。', '当たりです。見えていますね。', '正解です。その調子で。', '合っています。次も当ててください。'],
    ['二度続けて当てましたね。偶然ではなさそうです。', 'また当たり。流れが見えていますね。', '二連続。悪くない目です。'],
    ['その目は使えます。上に報告しておきます。', '三連続。企画会議に呼びたいくらいです。', '三度目も当たり。評価を改めます。'],
    ['四連続ですか。……少し見直しました。', '四連続。ここまで来ると、才能と呼びます。'],
    ['……正直、驚いています。', 'ここまで読めるなら、出す側でも勝てるはずです。期待しています。', '五回続けて当てる新人を、私は初めて見ました。', '……認めます。あなたは流れが見える人です。']],
  tanto: ['当たりです！ すごい、よく見てますね。', '正解でした。流れ、読めてますよ。', 'また当たり！ 郷田さんにも伝えておきます。', '当たりました。その感覚、大事にしましょう。'],
};
const PREDICT_MISS = {
  chief: ['外れました。流れを見てください。', '違いましたね。手札の枚数を見ていましたか。', '外れです。次は当ててください。', '読み違いです。誰が温存していたか、思い出してください。'],
  chiefStreak: ['……外れましたか。続いていたのに、惜しい。', '連続はここまでですね。また積み直してください。', '外れ。……少し残念です。'],
  tanto: ['外れちゃいましたね。でも見ているだけで勉強になります。', '惜しい。次は当たりますよ。', '違いましたね。気にしなくて大丈夫です。'],
};
const PREDICT_SELF = { chief: ['……自分で取りましたか。予想より、そのほうが良い。', '聞いておいて何ですが、自分で取るのが正解です。'], tanto: ['自分で取っちゃいましたね！ それがいちばんです。', '予想より先に、ご自分で。さすがです。'] };
let PREDICT_RECALL = n => [`先月は予想を${n}回当てましたね。今月も見ています。`, `先月の予想、${n}回的中。あの目を、出すほうにも使ってください。`, `先月${n}回。流れを読む力は確認しました。今月は結果で見せてください。`];

function predictState() { if (!dyn.predict) dyn.predict = { streak: 0, month: 0, last: 0, asked: 0 }; return dyn.predict; }
function predictSay(who, text) { const n = makeNote(who === 'tanto' ? 'tanto' : 'nag', { text, noHello: true }); pushNote(n); }
// 月の始まり：先月よく当てていたら、郷田が覚えている
function predictMonthStart() {
  predictClose();
  Predict.asked = 0;
  const S = predictState();
  S.last = S.month || 0; S.month = 0;
  if (S.last >= 2 && !Pressure.on && notifyActive()) { const text = pickOf(PREDICT_RECALL(S.last)), g = dyn.gen; setTimeout(() => { if (dyn && dyn.gen === g && Flow.inGame && !Flow.skip) predictSay('chief', text); }, 5200 * Math.max(0.6, spd() || 1)); }
}
// 自分がパスしたあと：聞くかどうか
function predictMaybeAsk() {
  if (!PREDICT_ON) return;
  if (Predict.open || !spd() || Flow.skip || !notifyActive() || !game || game.finished || !game.active[0] || !game.field.top) return;
  if (!playerHouse(dyn).history.length || Predict.asked >= PREDICT_MAX) return;
  const rivals = seats.map((h, i) => i).filter(i => i > 0 && game.active[i]);
  if (rivals.length < 2 || Math.random() > 0.6) return;
  const S = predictState(), who = Pressure.on ? 'tanto' : 'chief';
  Predict.asked++; S.asked = (S.asked || 0) + 1;
  Predict.open = { who, pick: -1, rivals, grace: 2 };     // grace：答えるまでのあいだ、相手の番を少しだけ待たせる回数
  predictSay(who, S.asked <= 2 ? PREDICT_FIRST[who] : pickOf(PREDICT_Q[who]));
  for (const i of rivals) if (Wins[i]) Wins[i].el.classList.add('predict-open');
}
// 相手の窓を押した
function predictPick(seat) {
  const P = Predict.open;
  if (!P || !P.rivals.includes(seat) || !Wins[seat]) return;
  P.pick = seat;
  for (const i of P.rivals) if (Wins[i]) Wins[i].el.classList.toggle('predict-pick', i === seat);
  Sound.play('select');
  fxPop(Wins[seat].el, { k: 1.05 });
  const [x, y] = juiceCenter(Wins[seat].el); fxRing(x, y, { size: 80, scale: 1.6, color: '--violet' });
}
function predictClose() {
  Predict.open = null;
  for (const W of Wins) if (W) W.el.classList.remove('predict-open', 'predict-pick');
}
// 場が流れた：答え合わせ（答えていなければ、何も言わない）
function predictResolve(winner) {
  const P = Predict.open;
  if (!P) return;
  predictClose();
  if (winner < 0 || !spd() || Flow.skip) return;
  const S = predictState();
  if (winner === 0) { if (P.pick >= 0 || Math.random() < 0.5) predictSay(P.who, pickOf(PREDICT_SELF[P.who])); return; }
  if (P.pick < 0) return;
  if (P.pick === winner) {
    S.streak = (S.streak || 0) + 1; S.month = (S.month || 0) + 1;
    predictSay(P.who, P.who === 'tanto' ? pickOf(PREDICT_HIT.tanto) : pickOf(PREDICT_HIT.chief[Math.min(5, S.streak)]));
    if (Wins[winner]) { const [x, y] = juiceCenter(Wins[winner].el); fxBurst(x, y, { n: 12, r: 60, colors: ['--violet', '--blue', '--pink'], shapes: ['star', 'dot'] }); }
  } else {
    const was = S.streak || 0; S.streak = 0;
    predictSay(P.who, P.who === 'tanto' ? pickOf(PREDICT_MISS.tanto) : pickOf(was >= 3 ? PREDICT_MISS.chiefStreak : PREDICT_MISS.chief));
  }
}
// 窓を押したら答えになる（窓は月ごとに作り直されるので、親で受ける）
document.addEventListener('click', e => {
  if (!Predict.open) return;
  const el = e.target.closest && e.target.closest('.rwin.predict-open');
  if (!el) return;
  const seat = Wins.findIndex(W => W && W.el === el);
  if (seat > 0) predictPick(seat);
});
