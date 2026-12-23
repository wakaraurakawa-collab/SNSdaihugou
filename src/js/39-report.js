// ================================================================
//  月次活動報告：月末の結果を、事務所（マネジメント部・郷田）から届く書類として見せる
//  所見は郷田の言葉。評価の擬人化なので、良い月は素直に認め、悪い月はそのまま言う
//  （配慮はしてよい。励まし・肩入れ・皮肉・「…」はなし。札遊びの言葉は使わない）
// ================================================================
const REPORT_VIEW = {
  top: ['今月の1位です。数字のとおりの結果です。来月も同じ水準を求めます。', '話題を取るべき場面で取っていました。評価します。', '今月はあなたの月でした。箱の数字を引っ張ったのはあなたです。', '1位は結果です。運ではありません。来月はこれが基準になります。',
    '文句のない内容でした。事務所としても動きやすくなります。', '登録者の伸びは箱でいちばんです。よくやりました。', '今月の配信は見事でした。次は、続けられるかを見ます。', '期待した以上の結果です。来月の目標を上げます。',
    '箱の顔として十分な数字です。良い仕事でした。', '今月は誰もあなたを止められませんでした。そのまま報告します。'],
  high: ['上位です。悪くない数字です。1位との差は、締めるべき話題を譲ったところにあります。', '安定していました。評価します。上を取るには、もう一つ強い投稿が要ります。', '上位を守りました。十分な結果です。', '今月は手堅い内容でした。伸びは出ています。',
    '良い月でした。1位を取れる位置にいます。', '数字は伸びています。この位置を続けてください。', '崩れませんでした。それは評価に値します。', '上位です。ただ、看板と呼ぶにはまだ足りません。',
    '今月の内容なら、案件を回せます。良い結果です。', '大きな失点がありません。それが今月の順位の理由です。'],
  low: ['今月は下位です。話題を取れた回数が足りません。', '数字は伸びていません。投稿の出しどころを見直してください。', '存在感が薄い月でした。来月は一度でいいので、話題を取ってください。', '悪い月でした。原因は、強い投稿を抱えたまま終わったことです。',
    '下から数えたほうが早い順位です。このままでは勢いが落ちます。', '今月は結果が出ていません。来月の内容で判断します。', '伸び悩んでいます。事実として伝えます。', '埋もれていました。体調に問題がないなら、内容の問題です。',
    '今月の順位では、枠を増やせません。来月の数字を見ます。', '話題に乗る側で終わりました。取る側に回ってください。'],
  bottom: ['最下位です。勢いが落ちています。続けば、進退の話をすることになります。', '今月の数字では、枠を守れません。来月は順位を上げてください。', '厳しい結果です。言い換えはしません。最下位です。', '最下位が続けば、卒業の話になります。それが決まりです。',
    '今月は何も取れていません。来月、最下位を抜けてください。', '結果は最下位です。事務所は数字で判断します。', 'このままでは続けられません。来月の順位で判断します。', '最下位です。休みが必要なら、先に言ってください。',
    '箱のなかで、いちばん見られていない月でした。事実です。', '最下位の報告を書くのは、こちらも本意ではありません。来月の数字を待ちます。'],
  dead: ['勢いが尽きました。規定により、今月で卒業です。これまでの配信、おつかれさまでした。', '卒業が決まりました。数字での判断です。活動は、きちんとしたものでした。', '今月をもって卒業です。決定は変わりません。長いあいだ、おつかれさまでした。', '規定の数字を下回りました。卒業とします。最後まで配信を続けたことは、記録に残します。'],
};
function reportView(report, me) {
  if (report.playerDead || !me) return esc(pickOf(REPORT_VIEW.dead));
  const row = report.rows.find(r => r.id === me.id);
  const n = report.rows.length, pos = row ? row.pos : n - 1;
  const k = pos === 0 ? 'top' : pos === n - 1 ? 'bottom' : pos < n / 2 ? 'high' : 'low';
  return esc(pickOf(REPORT_VIEW[k]));
}
// 外部評価：ファンのコメントの抜粋。順位の呼び名（覇権・オワコンなど）は社内の言葉ではなく、ここに引いたコメントの中にだけ出てくる
// （書類の中では、文書ソフトが知らない言葉として赤い波線がつく）。{n} 名前 / {w} 呼び名
const REPORT_FANS = {
  覇権: ['{n}が今月の{w}なのは確定してる', '今月は{n}の月だった。文句なしの{w}', '{w}は{n}でしょ、数字見たらわかる', 'タイムライン開くたび{n}がいる。これが{w}か', '{n}、完全に{w}取ったな', '箱の{w}は{n}で異論ないと思う', '今月の{n}は強すぎた。{w}すぎる',
    '{n}の{w}感、今月えぐかった', '誰が{w}かって聞かれたら{n}って答える', '{n}しか勝たん月だった。{w}おめでとう', '{w}の座、{n}から動く気がしない', '今月の話題ぜんぶ{n}が持っていった。{w}', '{n}が{w}になる日が来ると思ってた', '切り抜きが{n}だらけ。そりゃ{w}だわ'],
  人気者: ['{n}、じわじわ{w}になってきてる', '{n}は安定の{w}枠', '今月の{n}、普通に{w}だったと思う', '{w}といえば{n}みたいな空気ある', '{n}は{w}だけど、もう一歩で上に行けそう', '{n}の配信、いつ行っても人がいる。{w}だ', '{n}は箱の{w}。ここは譲れない',
    '気づいたら{n}が{w}ポジションにいた', '{n}、{w}なのに偉ぶらないのが良い', '今月も{n}は{w}してた', '{n}の{w}っぷりは見てて安心する', '{w}の{n}が1位を取る月を待ってる'],
  中堅: ['{n}は{w}どころって感じ', '{n}、良くも悪くも{w}', '{n}は{w}で落ち着いてる', '今月の{n}は{w}。可もなく不可もなく', '{n}は{w}の位置から動かないな', '{w}の{n}、そろそろ跳ねてほしい', '{n}は{w}だけど配信は好き', '{n}の{w}感、嫌いじゃない'],
  過疎: ['{n}の枠、今月ちょっと{w}ってた', '{n}、最近{w}気味で心配', '{n}のコメント欄が{w}。自分だけ喋ってる', '{n}は{w}だけど、そこが落ち着く', '今月の{n}は{w}だったね', '{n}の配信、{w}すぎて名前覚えられた', '{w}の{n}を見守る会',
    '{n}、内容は良いのに{w}なのが惜しい', '{n}の枠は{w}だから穴場', '{n}が{w}なの、時間帯のせいだと思いたい', '正直、今月の{n}は{w}だった', '{w}でも{n}は毎日やってる。えらい'],
  オワコン: ['{n}、もう{w}って言われてて悲しい', '{n}は{w}とか言うな。言うな', '今月の{n}、さすがに{w}感ある', '{n}が{w}扱いされてるの見た', '{w}って言われてからが{n}の本番', '{n}、{w}になる前に一回見てほしい', '{n}は{w}じゃない、タイムラインが悪い',
    '正直{n}は{w}だと思う。数字が言ってる', '{n}の話題、今月まったく見なかった。{w}か', '{w}の{n}をまだ推してるのは自分だけか', '{n}、{w}から這い上がる回が見たい', '{n}が{w}って言われるの、初配信から見てる身にはつらい'],
  ほか: ['{n}の笑い方が好き', '{n}は声がいい。それだけで見られる', '{n}の雑談、内容がないのに2時間聞ける', '{n}のサムネ、毎回ちょっと変で好き', '{n}は挨拶が丁寧なところが好き', '{n}のゲーム、下手なのが良い', '{n}は負けたときのリアクションが本体', '{n}の歌枠、選曲が渋い', '{n}の配信は作業用にちょうどいい',
    '{n}は投稿の時間が毎回おかしい', '{n}のファンアート、最近増えた気がする', '{n}は切り抜きより本編が面白いタイプ', '{n}の「おつ」の言い方が好き', '{n}、マイクの音が良くなった', '{n}は告知が遅い。そこも込みで好き', '{n}の枠は民度が高い', '{n}はコメントをよく拾ってくれる', '{n}の朝配信、起きられないけど応援してる',
    '{n}は同期の話をするとき楽しそう', '{n}の立ち絵、動くとさらに良い', '{n}は寝落ちしそうな声で3時間やる', '{n}の企画、準備の量がおかしい', '{n}は怒らないのがすごい', '{n}の語彙、たまに古い', '{n}はスケジュールどおりに始まったことがない', '{n}の配信で初めて投げ銭した', '{n}は終わり方がいつも雑で好き',
    '{n}の枠だけ時間の流れが違う', '{n}は箱のなかでいちばん飯の話をする', '{n}のくしゃみ、切り抜かれすぎ', '{n}は褒められると黙るところが良い', '{n}の配信タグ、いまだに覚えられない', '{n}は深夜のほうが面白い', '{n}の説明、わかりやすいのに長い', '{n}は初見に優しい', '{n}の待機画面の曲が頭から離れない'],
};
// 何ヶ月も同じコメントが続かないように、最近使ったものを dyn.reportSeen に覚えておく（保存に乗る。古い保存にはなくてよい）
function reportFanPick(kind) {
  const pool = REPORT_FANS[kind] || REPORT_FANS.ほか, key = REPORT_FANS[kind] ? kind : 'ほか';
  const seen = dyn.reportSeen || (dyn.reportSeen = []);
  let idx = pool.map((_, i) => i).filter(i => !seen.includes(key + i));
  if (!idx.length) { dyn.reportSeen = seen.filter(k => !k.startsWith(key)); idx = pool.map((_, i) => i); }
  const i = idx[Math.floor(Math.random() * idx.length)];
  dyn.reportSeen.push(key + i);
  if (dyn.reportSeen.length > 70) dyn.reportSeen.splice(0, dyn.reportSeen.length - 70);
  return pool[i];
}
// 抜粋するコメントは、すべて本人についてのもの：順位の呼び名が入ったものを2件、呼び名のないものを2件
function reportFans(report) {
  const r = report.rows.find(x => houseById(dyn, x.id).isPlayer);
  if (!r) return [];
  const h = houseById(dyn, r.id), w = tl(r.title);
  const fill = t => esc(t).replace(/\{n\}/g, esc(h.name)).replace(/\{w\}/g, `<u class="rp-red">${esc(w)}</u>`);
  const out = [fill(reportFanPick(w))];
  for (const k of [w, 'ほか', 'ほか']) out.splice(1 + Math.floor(Math.random() * out.length), 0, fill(reportFanPick(k)));
  return out;
}
// 本人確認の欄：タップすると自分の電子印が押せる（押さなくても先へ進める。ごっこ遊びの小道具）
function reportStampName(name) { const t = [...String(name || '').replace(/\s/g, '')]; return (t.length <= 3 ? t : t.slice(0, 2)).join('') || '確認'; }
function reportStamp(btn) {
  if (!btn || btn.classList.contains('on')) return;
  btn.classList.add('on');
  const nm = reportStampName(btn.dataset.name);
  btn.innerHTML = `<span class="rp-stamp mine${[...nm].length > 2 ? ' c3' : ''}">${esc(nm)}</span>`;
  btn.setAttribute('aria-label', '確認の印を押しました');
  Sound.resume(); Sound.play('select');
  announce('確認の印を押しました');
}
const REPORT_WORDS = /覇権|人気者|中堅|過疎|オワコン/g;
const reportRed = t => esc(t).replace(REPORT_WORDS, m => `<u class="rp-red">${m}</u>`);
const reportDelta = n => n === 0 ? '±0' : (n > 0 ? '+' : '▲') + fmtCount(Math.abs(n));      // 減は事務書類の書き方で ▲
// 月次活動報告を組む。件名・記・番号つきの項目・表・以上、という社内文書の型
function reportRender(report, o) {
  const all = dyn.houses.concat(dyn.fallen || []);
  const me = all.find(h => h.isPlayer);
  const m = calMonth(report.gen), d = CAL_DAYS[m - 1], no = String(report.gen).padStart(3, '0');
  $('chronFile').textContent = `月次活動報告_${m}月度.pdf`;
  $('chronAddr').innerHTML = `office.local/report/<b>${no}.pdf</b>`;
  const deadIds = new Set(report.events.filter(e => e.type === 'extinct' || e.type === 'annex').map(e => e.id));
  const rows = report.rows.map(row => {
    const h = houseById(dyn, row.id), f = row.fol, fd = f ? f.after - f.before : 0, pd = Math.max(0, row.after) - row.before;
    return `<tr class="${h.isPlayer ? 'me' : ''}${deadIds.has(row.id) ? ' dead' : ''}"><td class="n">${row.pos + 1}</td><td class="nm">${esc(h.name)}${h.isPlayer ? '<small>（本人）</small>' : ''}${deadIds.has(row.id) ? '<small>（卒業）</small>' : ''}</td>`
      + `<td class="r">${f ? fmtCount(f.after) : '−'}</td><td class="r">${f ? reportDelta(fd) : '−'}</td><td class="r">${row.before}→${Math.max(0, row.after)}<small>（${pd === 0 ? '±0' : (pd > 0 ? '+' : '▲') + Math.abs(pd)}）</small></td></tr>`;
  }).join('');
  // 特記事項：今月のハイライトと、卒業・デビュー・箱の状況の変更
  const notes = [];
  for (const x of monthHighlights()) {
    const who = x.h ? esc(x.h.name) : '', num = String(x.num || '').replace(/<[^>]+>/g, '').trim();
    if (x.kind === 'post') notes.push(`箱全体で最も反響の大きかった投稿は、${who}の${esc(x.text)}（反応 ${esc(num)}件）。`);
    else if (x.kind === 'trend') notes.push(`トレンドの最高位は ${esc(x.text)}（${who}、${esc(num.replace('のポスト', ''))}）。`);
    else if (x.kind === 'quiet') notes.push(`発言の最も少なかった者は、${who}（${esc(x.text.replace('パス', '見送り'))}）。`);
  }
  const hiN = notes.length;
  for (const e of report.events) {
    const h = houseById(dyn, e.id);
    if (e.type === 'extinct') notes.push(`${esc(h.name)}（${h.ki || 1}期生）が卒業。活動期間${h.history.length}ヶ月、最終の登録者数${fmtCount(h.followers || 0)}人。`);
    if (e.type === 'annex') { const by = houseById(dyn, e.by); notes.push(`${esc(h.name)}が卒業。ファンは${esc(by.name)}へ移行（勢い+${e.gain}${e.fol ? `、登録者+${fmtCount(e.fol)}人` : ''}）。`); }
    if (e.type === 'enter') notes.push(`${h.ki || 2}期生 ${esc(h.name)}（${esc(h.handle)}）がデビュー（勢い${h.power}、登録者数${fmtCount(h.followers || 0)}人）。`);
    if (e.type === 'era') { const E2 = ERA_DEFS[e.key]; notes.push(`箱の状況が「${esc(E2.name)}」へ移行。${esc(E2.desc)}`); }
  }
  // 投げ銭の状況（本人あて）と、本人の投稿の実績
  const yen = n => '¥' + Math.round(n).toLocaleString('ja-JP');
  const tips = MonthStats.tips.slice().sort((a, b) => b.amt - a.amt), tipSum = tips.reduce((a, t) => a + t.amt, 0);
  const tipHTML = tips.length
    ? `<p class="rp-p">当月の投げ銭は、合計 <b>${yen(tipSum)}</b>（${tips.length}件）。金額の上位を以下に抜粋する。</p>`
      + `<table class="rp-table rp-t2 rp-tips"><thead><tr><th>金額</th><th>送り主</th><th>コメント（原文のまま）</th></tr></thead><tbody>${tips.slice(0, 3).map(t => `<tr><td class="r">${yen(t.amt)}</td><td class="w">${esc(t.name)}</td><td class="w">${t.msg ? reportRed(t.msg) : '（コメントなし）'}</td></tr>`).join('')}</tbody></table>`
    : `<p class="rp-p">当月、本人あての投げ銭の記録はなし。</p>`;
  const myPosts = me ? MonthStats.posts.filter(p => p.h && p.h.id === me.id) : [];
  const topPosts = myPosts.filter(p => isFinite(p.buzz)).sort((a, b) => b.buzz - a.buzz).slice(0, 3);
  const postHTML = myPosts.length
    ? `<p class="rp-p">当月の投稿は ${myPosts.length}本。反響の大きかったものを以下に示す。</p>`
      + (topPosts.length ? `<table class="rp-table rp-t2"><thead><tr><th>順</th><th>投稿</th><th>反応数</th></tr></thead><tbody>${topPosts.map((p, i) => `<tr><td class="n">${i + 1}</td><td class="w">「${esc(p.title)}」</td><td class="r">${fmtCount(p.buzz)}件</td></tr>`).join('')}</tbody></table>` : '')
    : `<p class="rp-p">当月、本人の投稿の記録はなし。</p>`;
  const memo = [];
  if (o.warn) memo.push(`<li id="chronWarn" class="${o.warnKind === 'note' ? 'rp-memo' : 'warn'}">${o.warnKind === 'note' ? '' : '<b>【要対応】</b>'}${reportRed(o.warn)}</li>`);
  if (o.goal) memo.push(`<li id="chronGoal" class="${o.done ? 'done' : ''}">${reportRed(o.goal)}</li>`);
  const li = (t, i) => `<li${i < hiN ? ' class="rp-hi"' : ''}>${t}</li>`;
  $('chronDoc').innerHTML = `<div class="rp-top"><span class="rp-secret">社外秘</span><span class="rp-no"><span>文書番号 YN9-M-${no}</span><span>${m}月${d}日</span></span></div>`
    + `<p class="rp-to"><b>${me ? esc(me.name) : ''}</b> 殿</p>`
    + `<div class="rp-from"><span>${AGENCY} マネジメント部<br>チーフマネージャー 郷田</span><table class="rp-seal"><tr><th>承認</th><th>作成</th><th>本人確認</th></tr><tr><td><span class="rp-stamp">郷田</span></td><td><span class="rp-stamp s2">佐伯</span></td><td>${me && !report.playerDead ? `<button class="rp-mystamp" type="button" data-name="${esc(me.name)}" aria-label="確認の印を押す"><span class="rp-ghost">印</span></button>` : ""}</td></tr></table></div>`
    + `<h2 id="chronTitle">月次活動報告（${m}月度）</h2>`
    + `<p class="rp-intro">標記の件、${m}月度の活動結果を下記のとおり報告する。内容を確認のうえ、来月の活動に反映されたい。</p><p class="rp-ki">記</p>`
    + `<h3 class="rp-h">対象期間</h3><p class="rp-p">${m}月1日〜${m}月${d}日（活動${report.gen}ヶ月目）<br>箱の状況：${esc(ERA_DEFS[report.era].name)}</p>`
    + `<h3 class="rp-h">箱内順位および主要指標</h3>`
    + `<table class="rp-table"><thead><tr><th>順位</th><th>氏名</th><th>登録者数</th><th>前月比</th><th>勢い<small>（前月→当月）</small></th></tr></thead><tbody>${rows}</tbody></table>`
    + `<p class="rp-fn">${m}月${d}日時点。登録者数の単位は人。▲は減。</p>`
    + `<h3 class="rp-h">本人に関する外部評価</h3><p class="rp-p">SNS上の投稿から、本人に関するものを抜粋する（原文のまま）。</p><ul class="rp-quotes">${reportFans(report).map(t => `<li>「${t}」</li>`).join('')}</ul>`
    + `<h3 class="rp-h">投げ銭の状況</h3>${tipHTML}`
    + `<h3 class="rp-h">投稿の実績</h3>${postHTML}`
    + `<h3 class="rp-h">特記事項</h3>` + (notes.length ? `<ol class="rp-list" id="chronHi">${notes.map(li).join('')}</ol>` : `<p class="rp-p">特になし。</p>`)
    + `<h3 class="rp-h">所見</h3><p class="rp-view">${reportView(report, dyn.houses.find(h => h.isPlayer))}</p><p class="rp-sign">（記入：郷田）</p>`
    + `<h3 class="rp-h">連絡事項</h3>` + (memo.length ? `<ol class="rp-list">${memo.join('')}</ol>` : `<p class="rp-p">特になし。</p>`)
    + `<p class="rp-end">以上</p><p class="rp-contact">本件に関する問い合わせ先：マネジメント部 担当 佐伯（内線 209）<br>写し：営業部 日比野</p><p class="rp-form" aria-hidden="true"><span>様式 M-1（月次）　保存期間 3年　取扱注意</span><span>1 / 1</span></p>`;
  // 毎回、書類の冒頭から見せる（前の月に下まで送ったままになっているので戻す）
  for (const el of [$('chronicle'), $('chronicle').querySelector('.sheet'), $('chronDoc')]) if (el) el.scrollTop = 0;
  requestAnimationFrame(() => { const o = $('chronicle'); if (o) o.scrollTop = 0; });
  $('chronDoc').onclick = e => { const b = e.target.closest && e.target.closest('.rp-mystamp'); if (b) reportStamp(b); };
}

// ================================================================
//  始末書：反則上がりをした月に、月次活動報告のあとで本人が出す書類（様式 M-3）
//  下書きは担当の佐伯。本人は再発防止策を1つ選び、印を押して提出する。提出すると郷田の受領印が押される
//  ごっこ遊びの書類で、数字には関わらない。何通目かは dyn.shimatsu に数える（保存に乗る。古い保存にはなくてよい）
// ================================================================
// 事案の種類。反則上がり（ルール上の出来事）を、現実にありそうな配信の不祥事として書く。札やルールの言葉は書類に出さない
//   event：発生した事案（{date}＝発生日）／line：経過の4行（発生・指摘・非公開・注意）／cause：原因／after：影響の4つめ／plans：再発防止策（4つから3つを出す）
const SHIMATSU_CASES = [
  { key: 'leak', event: '{date}の配信において、情報解禁前の企画の内容を、口頭で話した。',
    line: ['本人が、配信中の雑談で、解禁前の企画の内容に触れる。', 'コメント欄で、未公開の情報ではないかとの指摘が相次ぐ。', '運営事務局が、当該配信のアーカイブを非公開とする。', 'チーフマネージャーより、本人に注意。関係先へは事務所から報告。'],
    cause: '情報解禁日を自分の手帳だけで管理しており、配信の前に、話してよい範囲を確認していなかった。', after: '関係先へは、事務所より経緯を報告し、謝罪した。',
    plans: ['配信の前に、話してよい情報の範囲を担当マネージャーと確認する。', '情報解禁日の一覧を、担当マネージャーと共有の表で管理する。', '解禁前の資料は、配信用の端末と別の場所で保管する。', '判断に迷う話題は、配信中に触れず、配信後に確認する。'] },
  { key: 'screen', event: '{date}の配信において、未公開の予定が書かれた画面を、配信に映した。',
    line: ['本人が、画面の切り替え操作を誤り、未公開の予定表が配信に映る。', 'コメント欄で、映り込みの指摘が相次ぐ。画面の写しが出回る。', '運営事務局が、当該配信のアーカイブを非公開とする。', 'チーフマネージャーより、本人に注意。'],
    cause: '配信に映す画面と、作業用の画面を分けていなかった。', after: '映り込んだ予定のうち1件は、発表の日程を見直す。',
    plans: ['配信に映す画面と、作業用の画面を分ける。', '配信を始める前に、配信に使わない画面をすべて閉じる。', '画面の切り替えは、配信に映らない確認用の画面で確かめてから行う。', '社内の連絡ツールは、配信用の端末では開かない。'] },
  { key: 'early', event: '{date}、情報解禁の時刻より前に、告知の投稿を公開した。',
    line: ['本人が、解禁前の告知を投稿する。', 'コメント欄と引用で、解禁前ではないかとの指摘が相次ぐ。', '運営事務局が、当該投稿を削除し、配信のアーカイブを非公開とする。', 'チーフマネージャーより、本人に注意。関係先へは事務所から報告。'],
    cause: '投稿の予約時刻を確認せず、下書きをそのまま公開した。', after: '当該の告知は、あらためて正規の時刻に発表する。',
    plans: ['告知の投稿は、公開する前に担当マネージャーの確認を受ける。', '予約投稿は、日付と時刻を読み上げて確かめてから設定する。', '解禁前の下書きには、先頭に「解禁前」と書く。', '告知の文面は、解禁の当日に作成する。'] },
  { key: 'music', event: '{date}の配信において、利用の許諾を確認していない楽曲を流した。',
    line: ['本人が、許諾を確認していない楽曲を配信内で流す。', 'コメント欄で、権利上の問題を心配する声が相次ぐ。', '運営事務局が、当該配信のアーカイブを非公開とする。', 'チーフマネージャーより、本人に注意。権利者へは事務所から連絡。'],
    cause: '利用できる楽曲の一覧を確認せず、手元にあった音源を使った。', after: '権利者へは、事務所より経緯を報告した。',
    plans: ['配信で使う楽曲は、事務所の利用可能な一覧にあるものだけにする。', '一覧にない楽曲は、使う前に担当マネージャーに申請する。', '配信で使う音源は専用のフォルダにまとめ、それ以外を再生しない。', '歌う曲・流す曲は、配信の前日までに書き出して提出する。'] },
  { key: 'credit', event: '{date}の配信において、企業から提供を受けた配信である旨の表示をしなかった。',
    line: ['本人が、提供の表示をしないまま、案件の配信を始める。', 'コメント欄で、表示がないとの指摘が相次ぐ。', '運営事務局が、当該配信のアーカイブを非公開とする。', 'チーフマネージャーより、本人に注意。提供元へは事務所から報告。'],
    cause: '事務所のひな形を使わずに配信の枠を作り、表示の有無を確認しなかった。', after: '提供元へは、事務所より経緯を報告し、謝罪した。',
    plans: ['提供を受けた配信は、題と概要欄の表示を、開始前に担当マネージャーと確認する。', '案件の配信は、事務所のひな形から枠を作る。', '配信の開始前に、確認表（表示・題・概要欄）を読み上げる。', '案件の配信は、冒頭で提供である旨を口頭でも伝える。'] },
];
const SHIMATSU_INTRO = [
  'このたび、私の不注意により下記の事案を発生させ、視聴者の皆様ならびに関係各位に多大なご迷惑をおかけしました。深く反省し、下記のとおり報告いたします。',
  'このたびは、私の確認不足により下記の事案を起こし、視聴者の皆様と事務所にご迷惑をおかけしました。ここに経過を報告し、再発の防止を誓います。',
  '下記の事案は、ひとえに私の不注意によるものです。視聴者の皆様ならびに関係各位に深くお詫びし、経過と今後の対策を報告いたします。',
];
function showShimatsu(report) {
  return new Promise(resolve => {
    const me = dyn.houses.find(h => h.isPlayer), F = MonthStats.foul || { day: 1, clock: 21 * 60, title: '' };
    if (!me || !$('shimatsu')) return resolve();
    dyn.shimatsu = (dyn.shimatsu || 0) + 1;
    const nth = dyn.shimatsu, m = calMonth(report.gen), d = CAL_DAYS[m - 1], no = String(nth).padStart(3, '0');
    const row = report.rows.find(r => r.id === me.id) || {}, f = row.fol, n = report.rows.length;
    const hm = t => `${Math.floor(((t % 1440) + 1440) % 1440 / 60)}:${String(Math.round(t) % 60).padStart(2, '0')}`;
    // 事案は、前回と同じものを続けて出さない
    const pool = SHIMATSU_CASES.filter(c => c.key !== dyn.shimatsuCase), C = pool[Math.floor(Math.random() * pool.length)] || SHIMATSU_CASES[0];
    dyn.shimatsuCase = C.key;
    const line = C.line.map((x, i) => [F.clock + [0, 1, 3, 6][i], x]).concat([[null, `${m}月${d}日　箱内順位は最下位で確定。`]]);
    const plans = C.plans.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    $('shimFile').textContent = `始末書_${m}月.pdf`;
    $('shimAddr').innerHTML = `office.local/form/<b>M-3_${no}.pdf</b>`;
    $('shimDoc').innerHTML = `<div class="rp-top"><span class="rp-secret">社外秘</span><span class="rp-no"><span>文書番号 YN9-S-${no}</span><span>${m}月${d}日</span></span></div>`
      + `<p class="rp-to">${AGENCY} マネジメント部<br>チーフマネージャー <b>郷田</b> 殿</p>`
      + `<div class="rp-from"><span>${AGENCY} ${me.ki || 1}期生<br>${esc(me.name)}</span><table class="rp-seal"><tr><th>受領</th><th>本人</th></tr><tr><td id="shimRecv"></td><td><button class="rp-mystamp" type="button" data-name="${esc(me.name)}" aria-label="印を押す"><span class="rp-ghost">印</span></button></td></tr></table></div>`
      + `<h2 id="shimTitle">始　末　書</h2>`
      + `<p class="rp-intro">${pickOf(SHIMATSU_INTRO)}${nth > 1 ? `なお、始末書の提出は今回で${nth}回目です。` : ''}</p><p class="rp-ki">記</p>`
      + `<h3 class="rp-h">発生した事案</h3><p class="rp-p">${C.event.replace('{date}', `${m}月${F.day}日`)}</p>`
      + `<h3 class="rp-h">経過</h3><table class="rp-table rp-t2 rp-line"><thead><tr><th>時刻</th><th>出来事</th></tr></thead><tbody>${line.map(([t, x]) => `<tr><td class="n">${t === null ? '月末' : hm(t)}</td><td class="w">${x}</td></tr>`).join('')}</tbody></table>`
      + `<h3 class="rp-h">原因</h3><p class="rp-p">${C.cause}</p>`
      + `<h3 class="rp-h">影響</h3><ol class="rp-list"><li>箱内順位：${n}人中${(row.pos != null ? row.pos : n - 1) + 1}位${row.pos == null || row.pos === n - 1 ? '（最下位）' : ''}。</li><li>勢い：${row.before != null ? `${row.before}→${Math.max(0, row.after)}` : '−'}。${f ? `登録者数：${fmtCount(f.after)}人（前月比 ${reportDelta(f.after - f.before)}）。` : ''}</li><li>当該配信のアーカイブは非公開。</li><li>${C.after}</li></ol>`
      + `<h3 class="rp-h">再発防止策</h3><p class="rp-p">下記のうち、本人が実行するものに印をつける。</p><div class="sh-plans" role="radiogroup" aria-label="再発防止策">${plans.map((t, i) => `<button class="sh-plan" type="button" role="radio" aria-checked="false" data-i="${i}"><i class="sh-box" aria-hidden="true"></i><span>${esc(t)}</span></button>`).join('')}</div>`
      + `<p class="rp-end">以上</p><p class="rp-contact">下書き：マネジメント部 担当 佐伯</p>`
      + `<p class="rp-form" aria-hidden="true"><span>様式 M-3（始末書）　保存期間 3年　取扱注意</span><span>1 / 1</span></p>`;
    const doc = $('shimDoc'), btn = $('btnShimatsu'), hint = $('shimHint');
    let done = false;
    const ready = () => !!doc.querySelector('.sh-plan.on') && !!doc.querySelector('.rp-mystamp.on');
    const sync = () => { btn.disabled = !ready(); hint.textContent = ready() ? '提出できます。' : !doc.querySelector('.sh-plan.on') ? '再発防止策を1つ選んでください。' : '「本人」の欄をタップして、印を押してください。'; };
    doc.onclick = e => {
      if (done) return;
      const p = e.target.closest && e.target.closest('.sh-plan'), st = e.target.closest && e.target.closest('.rp-mystamp');
      if (p) { for (const o of doc.querySelectorAll('.sh-plan')) { o.classList.toggle('on', o === p); o.setAttribute('aria-checked', o === p); } Sound.resume(); Sound.play('select'); }
      if (st) reportStamp(st);
      sync();
    };
    btn.textContent = '提出する';
    btn.onclick = () => {
      if (done || !ready()) return;
      done = true; btn.disabled = true; hint.textContent = '提出しました。';
      setTimeout(() => { $('shimRecv').innerHTML = '<span class="rp-stamp recv">郷田</span>'; Sound.play('thud'); announce('始末書を提出しました。チーフマネージャーが受領しました。'); }, 350);
      setTimeout(() => { closeOverlay('shimatsu'); resolve(); }, 1700);
    };
    sync();
    openOverlay('shimatsu');
  });
}

// ================================================================
//  契約更新の書類：最初は1年契約。12ヶ月を終えたら、更新（無期限＝エンドレス）するかを本人が決める
//  ・更新する → その場で無期限契約に切り替えて、13ヶ月目へ（1年後の登録者は、1年契約の成績として記録する）
//  ・更新しない → 1年で満了。今までどおり1周年の結果の画面へ
//  返り値：true＝更新する／false＝更新しない
// ================================================================
const CONTRACT_VIEW = {
  top: ['1年間、結果を出した。更新を申し入れる理由は、それで足りる。', '月間1位を複数回取った。当社は、この水準が続くことを前提に更新を申し入れる。', '数字は基準を上回った。更新後も、同じ基準で評価する。'],
  mid: ['1年間、契約を全うした。当社は継続を希望する。判断は本人に任せる。', '成績は基準の範囲内。更新を申し入れる。更新後の評価は、継続した月数で行う。', '12ヶ月、配信を止めなかった。当社は更新を申し入れる。'],
  low: ['成績は十分とは言えない。ただし12ヶ月を終えた事実は評価する。継続するかは本人が決めること。', '数字には課題が残る。それを承知のうえで、当社は更新を申し入れる。', '下位の月が多かった。更新後は、勢いが尽きた時点で卒業となる。その条件で続けるかを決めること。'],
};
function saveYearRecord(h) {
  const best = bestRecord('bestYear'), fol = h.followers || 0;
  if (!best || fol > best.followers) store.set('bestYear', { gens: h.history.length, name: h.name, maxPower: h.maxPower, followers: fol, folK: FOL_K });
}
function showContract(report) {
  return new Promise(resolve => {
    const me = dyn.houses.find(h => h.isPlayer);
    if (!me || !$('contract')) return resolve(false);
    const m = calMonth(report.gen), d = CAL_DAYS[m - 1], n = me.history.length;
    const wins = winCount(me), last = me.history.filter(x => x.pos === x.n - 1).length;
    const tone = wins >= 3 ? 'top' : last >= Math.ceil(n / 2) ? 'low' : 'mid';
    $('conFile').textContent = '契約更新合意書.pdf';
    $('conAddr').innerHTML = 'office.local/form/<b>C-2_001.pdf</b>';
    $('conDoc').innerHTML = `<div class="rp-top"><span class="rp-secret">社外秘</span><span class="rp-no"><span>文書番号 YN9-C-001</span><span>${m}月${d}日</span></span></div>`
      + `<p class="rp-to">${AGENCY} ${me.ki || 1}期生<br><b>${esc(me.name)}</b> 殿</p>`
      + `<div class="rp-from"><span>${AGENCY} マネジメント部<br>チーフマネージャー 郷田</span><table class="rp-seal"><tr><th>当社</th><th>本人</th></tr><tr><td><span class="rp-stamp">郷田</span></td><td><button class="rp-mystamp" type="button" data-name="${esc(me.name)}" aria-label="本人の欄に印を押す"><span class="rp-tap">印</span></button></td></tr></table></div>`
      + `<h2 id="conTitle">専属マネジメント契約<br>更新合意書</h2>`
      + `<p class="rp-intro">貴殿との専属マネジメント契約（契約期間 1年）は、本日をもって満了する。下記の実績を踏まえ、当社は契約の更新を申し入れる。</p><p class="rp-ki">記</p>`
      + `<h3 class="rp-h">現契約の実績</h3><table class="rp-table rp-t2"><tbody>`
      + `<tr><td class="w">活動期間</td><td class="n">${n}ヶ月</td></tr><tr><td class="w">満了時の登録者数</td><td class="n">${fmtCount(me.followers || 0)}人</td></tr>`
      + `<tr><td class="w">月間1位</td><td class="n">${wins}回</td></tr><tr><td class="w">最下位</td><td class="n">${last}回</td></tr><tr><td class="w">勢いの最高値</td><td class="n">${me.maxPower}</td></tr></tbody></table>`
      + `<h3 class="rp-h">更新後の契約条件</h3><ol class="rp-list"><li>契約期間：期間の定めなし（無期限）。</li><li>終了：勢いが規定を下回った月をもって、卒業とする（現契約と同じ）。</li><li>評価指標：活動を継続した月数。</li><li>本人からの申し出による卒業：月間1位を通算${GOAL_WINS}回達成した後は、月末に本人から卒業を申し出ることができる${wins >= GOAL_WINS ? '（達成済み）' : `（現在${wins}回）`}。当社はこれを受理し、卒業配信の実施に協力する。</li></ol>`
      + `<h3 class="rp-h">更新しない場合</h3><p class="rp-p">本日をもって契約満了とし、満了時の登録者数を最終成績として記録する。</p>`
      + `<h3 class="rp-h">所見（記入：郷田）</h3><p class="rp-p">${pickOf(CONTRACT_VIEW[tone])}</p>`
      + `<h3 class="rp-h">本人の意思</h3><p class="rp-p">いずれかに印をつけ、「本人」の欄に押印のうえ提出すること。</p><div class="sh-plans" role="radiogroup" aria-label="本人の意思">`
      + `<button class="sh-plan" type="button" role="radio" aria-checked="false" data-v="1"><i></i><span>契約を更新する（無期限契約）</span></button>`
      + `<button class="sh-plan" type="button" role="radio" aria-checked="false" data-v="0"><i></i><span>契約を更新しない（1年で満了）</span></button></div>`
      + `<p class="rp-end">以上</p><p class="rp-contact">問い合わせ先：マネジメント部 担当 佐伯</p>`
      + `<p class="rp-form" aria-hidden="true"><span>様式 C-2（契約更新合意書）　保存期間 契約終了後5年　取扱注意</span><span>1 / 1</span></p>`;
    const doc = $('conDoc'), btn = $('btnContract'), hint = $('conHint');
    let done = false;
    const pick = () => doc.querySelector('.sh-plan.on');
    const ready = () => !!pick() && !!doc.querySelector('.rp-mystamp.on');
    const sync = () => { btn.disabled = !ready(); hint.textContent = ready() ? '提出できます。' : !pick() ? '更新する・しないのどちらかを選んでください。' : '「本人」の欄をタップして、印を押してください。'; };
    doc.onclick = e => {
      if (done) return;
      const p = e.target.closest && e.target.closest('.sh-plan'), st = e.target.closest && e.target.closest('.rp-mystamp');
      if (p) { for (const o of doc.querySelectorAll('.sh-plan')) { o.classList.toggle('on', o === p); o.setAttribute('aria-checked', o === p); } Sound.resume(); Sound.play('select'); }
      if (st) reportStamp(st);
      sync();
    };
    btn.textContent = '提出する';
    btn.onclick = () => {
      if (done || !ready()) return;
      done = true; btn.disabled = true;
      const renew = pick().dataset.v === '1';
      hint.textContent = renew ? '提出しました。契約を更新しました。' : '提出しました。本日をもって契約満了です。';
      Sound.play('thud');
      announce(renew ? '契約更新合意書を提出しました。無期限契約に更新しました。' : '契約更新合意書を提出しました。更新せず、1年で満了とします。');
      setTimeout(() => { closeOverlay('contract'); resolve(renew); }, 1500);
    };
    sync();
    openOverlay('contract');
  });
}
