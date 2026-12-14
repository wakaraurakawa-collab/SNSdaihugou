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
function newsFor(key) {
  const list = NEWS[key];
  if (!list) return null;
  const it = list[Math.floor(Math.random() * list.length)];
  const lastTop = dyn.lastOrder && houseById(dyn, dyn.lastOrder[0]);
  const top = (lastTop && dyn.houses.includes(lastTop) ? lastTop : null) || dyn.houses.slice().sort((a, b) => b.power - a.power)[0];
  const newest = dyn.houses.slice().sort((a, b) => (b.ki || 1) - (a.ki || 1) || b.founded - a.founded)[0];
  const face = key === 'rivals' ? newest : top;
  const fill = t => esc(t).replace(/\{top\}/g, esc(top.name)).replace(/\{new\}/g, esc(newest.name)).replace(/\{n\}/g, dyn.houses.length).replace(/\{ki\}/g, newest.ki || 1).replace(/\{ag\}/g, AGENCY);
  return { cat: it.cat, h: fill(it.h), lead: fill(it.lead), pts: it.pts.map(fill), face };
}
// 記事を開いて、閉じるまで待つ（タップ・クリック・キーで閉じる。放っておいても閉じる）
function newsFlash(key) {
  const N = newsFor(key);
  if (!N || !spd()) return Promise.resolve();
  const E = ERA_DEFS[key];
  const layer = $('news');
  const hold = 5200 * Math.max(0.6, spd());
  const art = lookFullURL(N.face.ava);
  layer.innerHTML = `<article class="news-win" style="--th:${themeColor(N.face.ava)}" role="dialog" aria-label="ニュース記事">`
    + `<div class="win-bar"><span class="lights"><i></i><i></i><i></i></span><span class="tab"><span class="news-fav">速</span><span class="tab-t">${NEWS_SITE}</span></span></div>`
    + `<div class="win-url"><span class="nav">‹ ›</span><span class="url">${LOCK_SVG}<span>news.local/<b>box/${esc(key)}</b></span></span></div>`
    + `<div class="news-body"><div class="news-meta"><span class="news-site">${NEWS_SITE}</span><span class="news-cat">${esc(N.cat)}</span><span class="news-date">${dyn.gen}ヶ月目の朝</span></div>`
    + `<h2 class="news-h">${N.h}</h2>`
    + `<div class="news-main"><figure class="news-fig">${art ? `<img src="${art}" alt="">` : ''}<figcaption>${esc(N.face.name)}</figcaption></figure>`
    + `<div class="news-text"><p class="news-lead">${N.lead}</p><ul class="news-pts">${N.pts.map(p => `<li>${p}</li>`).join('')}</ul></div></div>`
    + `<div class="news-foot"><span class="news-phase"><small>箱の流れ</small><b>${esc(E.name)}</b><i>${E.en}</i></span><span class="news-close">タップで閉じる<span class="news-prog"><i style="animation-duration:${Math.round(hold)}ms"></i></span></span></div>`
    + `</div></article>`;
  layer.hidden = false;
  Sound.play('update');
  announce(`ニュース。${N.h.replace(/<[^>]+>/g, '')}。${N.lead.replace(/<[^>]+>/g, '')}`);
  return new Promise(res => {
    let done = false;
    const close = () => {
      if (done) return; done = true;
      clearTimeout(timer); document.removeEventListener('keydown', onKey);
      layer.classList.add('out');
      setTimeout(() => { layer.hidden = true; layer.classList.remove('out'); layer.innerHTML = ''; res(); }, 220);
    };
    const onKey = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); close(); } };
    const timer = setTimeout(close, hold);
    layer.onclick = close;
    document.addEventListener('keydown', onKey);
  });
}
