// ================================================================
//  箱の流れ（時期）が変わった月：始まる前に、ネットのニュース記事がパッと開く
//  記事は雰囲気だけを伝える（時期でルールや数字は変わらない）
//  {top} 先月の覇権 / {new} いちばん新しい期生 / {n} 箱の人数 / {ki} いちばん新しい期 / {ag} 事務所
// ================================================================
const NEWS_SITE = 'ハコ速';      // 架空のニュースサイト
const NEWS = {
  rivals: [
    { cat: 'デビュー', h: '{ag}、新人デビューが止まらない　箱は一気に大所帯へ', lead: '{ag}が新しい期生のデビューを続けて発表した。タイムラインは初配信の告知で埋まり、ファンは「追いきれない」とうれしい悲鳴を上げている。', pts: ['新しい期生が次々とデビューする見込み', '先輩と後輩で注目の取り合いに', '覇権の{top}は「後輩、全員かわいい。全員ライバル」とコメント'] },
    { cat: 'デビュー', h: '「また新人？」{ag}の後輩ラッシュ、先輩たちの本音は', lead: 'デビューの発表が続く{ag}。箱が賑やかになる一方で、枠の取り合いは激しくなりそうだ。', pts: ['箱の人数はしばらく増える見込み', '同期・先輩・後輩の話題がタイムラインに増える', '{top}「埋もれないように、こっちも出す」'] },
  ],
  oligarchy: [
    { cat: '特集', h: '{ag}は「看板の時代」へ　注目は{top}に集中', lead: '箱の話題を{top}がさらい続けている。事務所は当面、新しい期生のデビューを予定していないという。', pts: ['新しい期生のデビューはしばらくなし', 'いまいる{n}人だけで注目を奪い合う', 'ファンの声「結局{top}の切り抜きを見てしまう」'] },
    { cat: '特集', h: '{top}一強？　{ag}、看板に話題が集まる季節', lead: '{ag}の数字を{top}が引っ張っている。新人のデビューは止まり、箱の顔ぶれはしばらく変わらない見通しだ。', pts: ['新しい期生のデビューはしばらくなし', '看板を追う側は、少ない枠を取りにいくことになる', '関係者「いまは看板を太くする時期」'] },
  ],
  peace: [
    { cat: '話題', h: '{ag}、空前の「てぇてぇ」ブーム　オフコラボ続々', lead: 'お泊まり会にオフコラボ、同期の誕生日凸。{ag}のタイムラインがここのところ妙に平和だ。', pts: ['コラボや仲良しの話題がタイムラインに増える', '新しい期生もときどきデビューする', '{top}「数字の話はいったん置いて、鍋をします」'] },
    { cat: '話題', h: '「箱推しでよかった」{ag}に仲良しの波', lead: '{ag}のメンバー同士の絡みが増え、切り抜きは「てぇてぇ」の文字で埋まっている。', pts: ['オフコラボの告知が続く見込み', '箱はほどよい人数で落ち着く', 'ファンの声「争わないで、でも大富豪はして」'] },
  ],
  revolution: [
    { cat: '速報', h: 'おすすめの仕組みが大幅変更か　{ag}にも波', lead: '配信サイトのおすすめの並びが変わったと、配信者のあいだで話題になっている。切り抜きとショート動画が強くなったとの声が多い。', pts: ['流行りの入れ替わりが速くなりそう', '切り抜き・ショートの話題がタイムラインに増える', '{top}「昨日まで伸びてた枠が急に静か。こわい」'] },
    { cat: '速報', h: '切り抜きの時代、再び　{ag}の勢力図は読めない', lead: 'おすすめの仕組みが変わり、{ag}でも「何が伸びるか分からない」と戸惑う声が出ている。', pts: ['落ち着かない時期がしばらく続く見込み', '新しい期生もデビューする', '関係者「強い人が強いとは限らない。いつもそうだが」'] },
  ],
  plague: [
    { cat: '分析', h: 'Vtuberブームに一服感　{ag}も静かな冬へ', lead: '配信を見る人の伸びがひと息ついている。{ag}は新しい期生のデビューをいったん止め、いまいるメンバーで冬を越す構えだ。', pts: ['新しい期生のデビューはしばらくなし', '箱は静かになり、顔ぶれはあまり変わらない', '{top}「見てくれる人を大事にする。それだけ」'] },
    { cat: '分析', h: '「最近、落ち着いたよね」{ag}に冬の気配', lead: 'ブームの熱がいったん引き、タイムラインの流れもゆっくりになった。{ag}の{n}人は、いつもどおり配信を続けている。', pts: ['新しい期生のデビューはしばらくなし', '春が来るまで、いまの顔ぶれで続く', 'ファンの声「こういう時期に残る人を推したい」'] },
  ],
};
// 記事の2段落目（数字で裏づける段落）。{topfol} 先月の覇権の登録者 / {newfol} いちばん新しい期生の登録者
const NEWS_MORE = {
  rivals: ['{ag}の所属は現在{n}人。いちばん新しい{ki}期生の{new}は、登録者{newfol}人でのスタートとなった。事務所は「デビューの順番で扱いを変えることはない」としている。', '{n}人になった{ag}では、配信の時間帯が重なる日が増えている。{ki}期生の{new}（登録者{newfol}人）は、先輩の枠が終わる深夜を狙って配信を始めた。', '登録者{topfol}人の{top}も、初配信の同時視聴には顔を出しているという。{ag}の広報は「{n}人それぞれに見せ場を作る」と話した。'],
  oligarchy: ['{top}の登録者は{topfol}人。{ag}の{n}人のなかで頭ひとつ抜けており、切り抜きの本数でも差が開いている。事務所は「全員に機会はある」とコメントした。', '{ag}の{n}人のうち、先月もっとも話題を集めたのは{top}だった。登録者は{topfol}人に達し、案件の相談も集中しているという。', '箱の外から見ると、{ag}は「{top}の事務所」になりつつある。登録者{topfol}人という数字について、本人は配信で「数字は見ていない」と述べた。'],
  peace: ['{ag}の{n}人は、今月だけで複数のコラボを予定している。登録者{topfol}人の{top}は「一人でやるより楽しい」と話し、後輩の枠にも顔を出している。', '{n}人そろっての企画も準備中だという。{top}（登録者{topfol}人）の配信では、ほかのメンバーの名前がコメント欄に並ぶ場面が増えた。', '事務所によると、メンバー同士の配信を行き来する視聴者が増えている。{top}の登録者は{topfol}人で、伸びはゆるやかだが安定している。'],
  revolution: ['影響は{ag}にも出ている。登録者{topfol}人の{top}の配信でも、おすすめ経由の視聴が先月と大きく変わったという。{n}人それぞれが、手探りで投稿の形を変えている。', '{ag}の{n}人のあいだでは、短い動画を先に出す動きが広がっている。{top}（登録者{topfol}人）は「昨日までの正解が通じない」と配信で語った。', '配信サイトは変更の内容を明らかにしていない。{ag}では、登録者{topfol}人の{top}を含む{n}人全員が、サムネイルと投稿時間の見直しを進めている。'],
  plague: ['{ag}の{n}人の配信時間は、先月とほぼ変わっていない。登録者{topfol}人の{top}は「増えない月も、配信はする」と話した。', '業界全体で新規の視聴者が減るなか、{ag}は{n}人の体制を維持する。{top}の登録者は{topfol}人で、横ばいが続いている。', '事務所は「いまは数を増やすより、続けることを優先する」と説明した。{top}（登録者{topfol}人）の配信には、いつもの顔ぶれが集まっている。'],
};
// アクセスランキング（箱の外の、業界のニュース。世界の広がりのための見出しで、遊びには関わらない）
const NEWS_RANK = [
  '「同接」の数え方、見直しへ　配信サイトが方針を発表', '個人勢の歌枠、深夜帯で静かなブーム', '切り抜き職人に聞く「伸びる15秒」の作り方', '投げ銭の読み上げ、どこまで読む？　配信者100人に聞いた',
  '収益化の審査、待ち時間が長引く傾向', '「初見です」は言うべきか問題、今年も決着つかず', '匿名メッセージ返し、深夜に読むと荒れる説を検証', '3Dお披露目ラッシュ、スタジオの予約は半年待ち',
  '案件配信の「PR」表記、新しい決まりをまとめた', '寝落ち配信が同接の自己記録を更新　本人は「覚えていない」', 'ミュート芸、今年の流行語候補に', '歌ってみたの編集者が足りない　依頼は3ヶ月待ち',
  '誕生日グッズ、アクリルスタンドの次に来るもの', 'ゲーミングチェア、結局あぐらで座る人が7割', '配信者の朝活、1ヶ月続いた人は2割', '「箱推し」と「単推し」、財布の中身を比べてみた',
  '新人の初配信、平均の同接は去年の1.4倍に', 'サムネイルの文字、年々大きくなっている', '卒業発表の文面、「前向きな」が9割', '大富豪配信がじわり人気　ローカルルールで毎回揉める',
  'メンバー限定配信の中身、外で話す人をどうするか', '凸待ち0人を回避する方法、先輩に聞いた', '配信の切り忘れ、今年の事故をまとめた', 'コラボの誘い、DMは何時に送るべきか',
  '週間スケジュール、日曜の夜に出す人が最多', '配布壁紙、縦長が主流に', '記念配信の逆凸、断られた回数ランキング', '高感度マイクの品薄続く　入荷は来月以降',
  'オフコラボの鍋、具材で派閥が割れる', '耐久配信の最長記録、また更新　今度は41時間', '「同期」という言葉、いつから使われているのか', '配信部屋の防音、いちばん効いたのは布団だった',
  '活動休止の告知、金曜の夜が多い理由', '登録者10万人の記念品、置き場所に困る人が続出', '雑談配信の話題、天気から入る人は4割', '初配信の自己紹介、長すぎると半分が帰る',
  '配信タグの決め方、後悔している人が6割', '切り抜きの無断転載、事務所が相次いで注意喚起', 'ファンアートの紹介枠、選ぶ側の苦労を聞いた', '声が枯れたときの配信、のど飴より白湯という結論',
];
// 記事の横の広告（架空の商品）
const NEWS_PR = [
  ['のど飴「配信前」', '1粒で3時間しゃべれる気がする。'], ['ゲーミング座椅子「玉座Z」', 'あぐら対応。背もたれは飾りです。'], ['防音室レンタル「しずか」', '叫んでも怒られない。初月無料。'], ['リングライト「後光」', '盛れる。まぶしい。'],
  ['切り抜き代行「キリヌキ工房」', '寝ている間に、15秒になります。'], ['配線かくし箱「なかったこと」', '机の下の現実を見ないために。'], ['目覚まし時計「朝活」5個セット', '全部止めてから二度寝できます。'], ['遮光カーテン「いま何時」', '昼も夜も、配信日和。'],
  ['マイクアーム「のびる」', '思ったより伸びます。'], ['常温の水「ただの水」24本', '配信者の机に、だいたいある。'], ['肩こり用クッション「耐久」', '8時間目からが本番。'], ['サムネ用フォント集「でかもじ」', '大きい文字は、だいたい正しい。'],
];
const NEWS_NAV = ['トップ', 'デビュー', '特集', '話題', '速報', '分析', 'ランキング'];
function newsPickN(list, n) { const a = list.slice(), out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]); return out; }
function newsFor(key) {
  const list = NEWS[key];
  if (!list) return null;
  const it = list[Math.floor(Math.random() * list.length)];
  const lastTop = dyn.lastOrder && houseById(dyn, dyn.lastOrder[0]);
  const top = (lastTop && dyn.houses.includes(lastTop) ? lastTop : null) || dyn.houses.slice().sort((a, b) => b.power - a.power)[0];
  const newest = dyn.houses.slice().sort((a, b) => (b.ki || 1) - (a.ki || 1) || b.founded - a.founded)[0];
  const face = key === 'rivals' ? newest : top;
  const fol = h => fmtCount(typeof curFollowers === 'function' ? curFollowers(h) : (h.followers || 0));
  const fill = t => esc(t).replace(/\{top\}/g, esc(top.name)).replace(/\{new\}/g, esc(newest.name)).replace(/\{n\}/g, dyn.houses.length).replace(/\{ki\}/g, newest.ki || 1).replace(/\{ag\}/g, AGENCY)
    .replace(/\{topfol\}/g, fol(top)).replace(/\{newfol\}/g, fol(newest));
  const more = NEWS_MORE[key] ? fill(NEWS_MORE[key][Math.floor(Math.random() * NEWS_MORE[key].length)]) : '';
  return { cat: it.cat, h: fill(it.h), lead: fill(it.lead), pts: it.pts.map(fill), more, face };
}
const NEWS_ICO = {
  link: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6.5 9.5l3-3M7 4.5l1-1a2.5 2.5 0 0 1 3.5 3.5l-1 1M9 11.5l-1 1A2.5 2.5 0 0 1 4.5 9l1-1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  mark: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4.5 2.5h7v11L8 11l-3.5 2.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  talk: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2.5 3.5h11v7.5H7l-3 2.5V11H2.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
};
// 記事を開いて、閉じるまで待つ（タップ・クリック・キーで閉じる。放っておいても閉じる。読み進めて動かしたら、勝手には閉じない）
// key に記事そのもの（newsGraduation の返り値など）を渡すと、その記事を出す。その場合は勝手に閉じない
function newsFlash(key) {
  const own = key && typeof key === 'object' ? key : null;
  const N = own || newsFor(key);
  if (!N || (!own && !spd())) return Promise.resolve();
  if (own) key = own.slug;
  const E = own ? { name: own.tag } : ERA_DEFS[key];
  const layer = $('news');
  const hold = own ? 0 : 7000 * Math.max(0.6, spd());
  const art = lookFullURL(N.face.ava);
  const month = typeof calMonth === 'function' ? calMonth(dyn.gen) : 4;
  const min = String(Math.floor(Math.random() * 6) * 10).padStart(2, '0');
  const rank = newsPickN(NEWS_RANK, 5), pr = NEWS_PR[Math.floor(Math.random() * NEWS_PR.length)];
  const talk = 40 + Math.floor(Math.random() * 460);
  const nav = NEWS_NAV.map(t => `<span${t === N.cat ? ' class="on"' : ''}>${t}</span>`).join('');
  layer.innerHTML = `<article class="news-win" style="--th:${themeColor(N.face.ava)}" role="dialog" aria-label="ニュース記事">`
    + `<div class="win-bar"><span class="lights"><i></i><i></i><i></i></span><span class="tab"><span class="news-fav">速</span><span class="tab-t">${N.h.replace(/<[^>]+>/g, '')} - ${NEWS_SITE}</span></span></div>`
    + `<div class="win-url"><span class="nav">‹ ›</span><span class="url">${LOCK_SVG}<span>news.local/<b>box/${esc(key)}-${String(dyn.gen).padStart(3, '0')}</b></span></span></div>`
    + `<div class="news-body">`
    + `<header class="nw-head"><span class="news-site">${NEWS_SITE}</span><small class="nw-tag">配信者と箱のニュース</small></header>`
    + `<nav class="nw-nav" aria-hidden="true">${nav}</nav>`
    + `<div class="nw-cols"><div class="nw-main">`
    + `<p class="nw-crumb" aria-hidden="true">トップ<i>›</i>事務所<i>›</i>${AGENCY}<i>›</i>${esc(N.cat)}</p>`
    + `<h2 class="news-h">${N.h}</h2>`
    + `<div class="nw-by"><span class="news-cat">${esc(N.cat)}</span><time>${own ? esc(own.date) : `${month}月1日 7:${min} 配信`}</time><span class="nw-writer">${NEWS_SITE}編集部</span><span class="nw-acts" aria-hidden="true">${NEWS_ICO.talk}<b>${talk}</b>${NEWS_ICO.mark}${NEWS_ICO.link}</span></div>`
    + `<figure class="news-fig">${art ? `<img src="${art}" alt="">` : ''}<figcaption>${esc(N.face.name)}（${AGENCY} ${N.face.ki || 1}期生）＝公式の立ち絵から</figcaption></figure>`
    + `<p class="news-lead">${N.lead}</p>`
    + `<div class="news-pts"><b>この記事のポイント</b><ul>${N.pts.map(p => `<li>${p}</li>`).join('')}</ul></div>`
    + (N.more ? `<p class="news-lead">${N.more}</p>` : '')
    + (N.more2 ? `<p class="news-lead">${N.more2}</p>` : '')
    + (N.fans ? `<div class="news-pts nw-voices"><b>ファンの声</b><ul>${N.fans.map(p => `<li>${p}</li>`).join('')}</ul></div>` : '')
    + `<p class="nw-tags"><span>#${esc(E.name)}</span><span>#${AGENCY}</span><span>#${esc(N.face.name)}</span></p>`
    + `</div><aside class="nw-side" aria-hidden="true">`
    + `<h3>アクセスランキング</h3><ol class="nw-rank">${rank.map(t => `<li><span>${esc(t)}</span></li>`).join('')}</ol>`
    + `<div class="nw-pr"><small>PR</small><b>${esc(pr[0])}</b><span>${esc(pr[1])}</span></div>`
    + `</aside></div>`
    + `<footer class="nw-foot" aria-hidden="true">© ${NEWS_SITE}　news.local　この記事は架空のものです</footer>`
    + `</div></article>`
    + `<div class="news-close">タップで閉じる${hold ? `<span class="news-prog"><i style="animation-duration:${Math.round(hold)}ms"></i></span>` : ''}</div>`;
  layer.hidden = false;
  Sound.play('update');
  announce(`ニュース。${N.h.replace(/<[^>]+>/g, '')}。${N.lead.replace(/<[^>]+>/g, '')}`);
  return new Promise(res => {
    let done = false;
    const close = () => {
      if (done) return; done = true;
      clearTimeout(timer); document.removeEventListener('keydown', onKey);
      layer.classList.add('out');
      setTimeout(() => { layer.hidden = true; layer.classList.remove('out', 'reading'); layer.innerHTML = ''; res(); }, 220);
    };
    const onKey = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); close(); } };
    const timer = hold ? setTimeout(close, hold) : 0;
    const body = layer.querySelector('.news-body');
    if (body) body.addEventListener('scroll', () => { clearTimeout(timer); layer.classList.add('reading'); }, { passive: true, once: true });
    layer.onclick = close;
    document.addEventListener('keydown', onKey);
  });
}

// ================================================================
//  卒業の記事：本人からの申し出による卒業（月間1位を通算 GOAL_WINS 回のあと、月末に「卒業を申し出る」）が通ったときだけ出る特別な記事
//  勢いが尽きて終わるときには出ない。数字は実際の成績（活動月数・登録者・月間1位の回数）
// ================================================================
const NEWS_GRAD = {
  h: ['{name}が卒業を発表　{m}ヶ月の活動に幕、最後の配信は同接{peak}人', '「自分で決めた」{name}、本人の申し出で卒業　{ag}は受理', '{name}の卒業配信に{peak}人　月間1位{w}回の{ki}期生、惜しまれつつ'],
  lead: ['{ag} {ki}期生の{name}が{date}、卒業配信を行い、{m}ヶ月の活動を終えた。卒業は本人からの申し出によるもので、事務所は契約の定めに基づきこれを受理した。',
    '{ag}は{date}、{ki}期生・{name}の卒業を発表した。本人から申し出があり、事務所が受理した。同日夜の卒業配信をもって、{m}ヶ月の活動に区切りをつけた。'],
  more: ['卒業配信の同時接続は最大{peak}人。コメント欄は開始前から流れが止まらず、投げ銭は読み上げが追いつかないほどだった。{name}は最後に「ここで終わるのは自分で決めたこと」と話し、いつもどおりの挨拶で枠を閉じた。',
    '{ag}は「契約の定めに基づく本人からの申し出であり、当社はこれを受理した。{m}ヶ月の活動に感謝する」とコメントした。{mate}',
    '勢いが落ちて活動を終える配信者が多いなか、月間1位を重ねたうえで自分から区切りをつける例は多くない。{name}の{m}ヶ月は、{ag} {ki}期生の記録として残る。',
    '卒業の理由について、{name}は多くを語らなかった。配信では、初配信からの切り抜きを自分で選んで流し、登録者{fol}人に向けて「見つけてくれてありがとう」と繰り返した。'],
  mate: ['箱のメンバーも配信に顔を出し、{top}は「席は空けておかない。でも忘れない」と書き込んだ。', '同じ箱の{top}は、配信の終わりぎわに「おつかれさま。あとは任せて」とコメントを残した。', '{top}ら箱のメンバーは、それぞれの枠で{name}との思い出を話している。'],
  fans: ['最後までいつもどおりで、それがいちばん泣けた', '推しが自分で決めた卒業なら、拍手で送る', 'アーカイブ、全部見返す', '初配信から見てた。ありがとう', '卒業配信の同接、過去最高だったの誇らしい', 'まだ実感がない。明日も配信ある気がする',
    '自分から言い出せる終わり方、かっこよかった', '箱のみんなが来てたの、ずるい。泣く', 'グッズ、買い足しておいてよかった', '最後の「またね」が「ばいばい」じゃなかった', '覇権のまま去るの、ずるいくらい綺麗', '通知が来ない生活に慣れられる気がしない'],
};
function newsGraduation(report) {
  const me = dyn.houses.find(h => h.isPlayer) || (dyn.dead || []).find(h => h.isPlayer);
  if (!me) return null;
  const gen = (report && report.gen) || dyn.gen, m = calMonth(gen), d = CAL_DAYS[m - 1];
  const fol = me.followers || 0, months = me.history.length, wins = winCount(me);
  const mateH = dyn.houses.filter(h => !h.isPlayer).sort((a, b) => b.power - a.power)[0];
  const one = a => a[Math.floor(Math.random() * a.length)];
  const fill = t => esc(t).replace(/\{name\}/g, esc(me.name)).replace(/\{ag\}/g, AGENCY).replace(/\{ki\}/g, me.ki || 1).replace(/\{m\}/g, months).replace(/\{w\}/g, wins)
    .replace(/\{fol\}/g, fmtCount(fol)).replace(/\{peak\}/g, fmtCount(Math.max(120, Math.round(fol * 0.28)))).replace(/\{date\}/g, `${m}月${d}日`)
    .replace(/\{mate\}/g, mateH ? esc(one(NEWS_GRAD.mate)).replace(/\{top\}/g, esc(mateH.name)).replace(/\{name\}/g, esc(me.name)) : '');
  const more = newsPickN(NEWS_GRAD.more, 2);
  return { slug: 'graduation', tag: '卒業配信', cat: '卒業', date: `${m}月${d}日 23:${String(10 + Math.floor(Math.random() * 5) * 10)} 配信`, face: me,
    h: fill(one(NEWS_GRAD.h)), lead: fill(one(NEWS_GRAD.lead)),
    pts: [`活動期間は${months}ヶ月、卒業時の登録者は${fmtCount(fol)}人`, `月間1位は通算${wins}回。${AGENCY}では、通算${GOAL_WINS}回のあと本人から卒業を申し出られる`, 'チャンネルとアーカイブは、当面のあいだ残る見込み'].map(esc),
    more: fill(more[0]), more2: fill(more[1]), fans: newsPickN(NEWS_GRAD.fans, 4).map(t => '「' + esc(t) + '」') };
}
