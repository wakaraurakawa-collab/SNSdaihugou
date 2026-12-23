// ================================================================
//  通知：人気者・覇権になると、DM・コラボのお誘い・案件の相談などが画面の端に届く
//  コラボは箱のメンバー（同期・先輩・後輩）から、案件や出演の話はマネージャー経由で。中身はあなたの段階（規模）に合わせる
//  （登場する事務所・会社・番組・ファンはすべて架空）。上部のベルで受信箱を見返せる
// ================================================================
const NOTE_KIND = {
  dm: { label: 'DM', c: '#3b82ff' },
  collab: { label: 'コラボのお誘い', c: '#ff4fa3' },
  pr: { label: '案件のご相談', c: '#ff9d3c' },
  art: { label: 'ファンアート', c: '#a77bff' },
  tip: { label: '投げ銭', c: '#f5b301' },
  offer: { label: '出演依頼', c: '#ff453a' },
  press: { label: '取材依頼', c: '#12b8c9' },
  staff: { label: '担当マネージャー', c: '#3f9d78' },
  tanto: { label: '担当マネージャー', c: '#3f9d78', snd: 'mgr', dur: 4800, cls: 'micro' },   // 助言・付き添い（味方）
  sales: { label: '営業', c: '#2f6fd0', snd: 'mgr', dur: 4800 },                              // 空気を読まない明るい連絡
  // 事務所からの圧（39-pressure.js）
  nag: { label: 'チーフマネージャー', c: '#ffb02e', snd: 'mgr' },
  micro: { label: 'チーフマネージャー', c: '#ff6a3d', snd: 'mgr', dur: 4800, cls: 'micro' },
  company: { label: '運営', c: '#9a8fb8', snd: 'ominous', dur: 8500, cls: 'ominous' },
  peak: { label: 'チーフマネージャー', c: '#d99a00', snd: 'mgr', dur: 5200, cls: 'micro' },
};
// 人気者（1）と覇権（2）で届く種類の重み
const NOTE_WEIGHTS = {
  1: { dm: 40, collab: 25, art: 12, tip: 13, pr: 6, staff: 4 },
  2: { dm: 24, collab: 18, pr: 14, art: 9, tip: 12, offer: 8, press: 8, staff: 7 },
};
// DMをくれるファン：ニックネーム＋SNSっぽい添え書き（@低浮上 など）。アイコンは顔ではなく、猫・風景・推し活グッズなど（26-fanicon.js）
const FAN_BASES = [
  ['ねこまる', 'nekomaru'], ['よふかし民', 'yofukashi'], ['ぽてと', 'potato'], ['みかん箱', 'mikanbako'], ['夜ふけのペンギン', 'yofuke_pen'], ['ゆるり', 'yururi'],
  ['たぬき寝入り', 'tanuki_neiri'], ['えびふらい', 'ebifry'], ['しろくま', 'shirokuma'], ['こんぶ', 'konbu'], ['ぴよ', 'piyo'], ['ねこじた', 'nekojita'],
  ['もちこ', 'mochiko'], ['とうふ', 'tofu'], ['ラムネ', 'ramune'], ['ほたて', 'hotate'], ['すあま', 'suama'], ['ちくわ', 'chikuwa'], ['かもめ', 'kamome'],
  ['しまえなが', 'shimaenaga'], ['こはく', 'kohaku'], ['あんこ', 'anko'], ['きなこ', 'kinako'], ['つくね', 'tsukune'], ['はんぺん', 'hanpen'], ['むぎちゃ', 'mugicha'],
  ['ほうじ茶', 'houjicha'], ['めろんぱん', 'melonpan'], ['からあげ', 'karaage'], ['おもち', 'omochi'], ['くるみ', 'kurumi'], ['ぷりん', 'purin'],
  ['わらびもち', 'warabimochi'], ['だいふく', 'daifuku'], ['おにぎり', 'onigiri'], ['ゆでたまご', 'yudetamago'], ['しめじ', 'shimeji'], ['なめこ', 'nameko'],
  ['こたつ', 'kotatsu'], ['ふとん', 'futon'], ['あくび', 'akubi'], ['ねむねむ', 'nemunemu'], ['ごろごろ', 'gorogoro'], ['ぽかぽか', 'pokapoka'], ['しずく', 'shizuku'],
  ['こもれび', 'komorebi'], ['ゆうやけ', 'yuuyake'], ['ほしくず', 'hoshikuzu'], ['つきみ', 'tsukimi'], ['はるかぜ', 'harukaze'], ['なつぞら', 'natsuzora'],
  ['あきさめ', 'akisame'], ['ゆきみ', 'yukimi'], ['あおば', 'aoba'], ['からす', 'karasu'], ['すずめ', 'suzume'], ['いるか', 'iruka'], ['くらげ', 'kurage'],
  ['うみうし', 'umiushi'], ['カピバラ', 'capybara'], ['ハリネズミ', 'harinezumi'], ['ぶんちょう', 'buncho'], ['しばいぬ', 'shibainu'], ['みけ', 'mike'],
  ['くろねこ', 'kuroneko'], ['さばとら', 'sabatora'], ['はちわれ', 'hachiware'], ['レモンティー', 'lemontea'], ['ソーダ', 'soda'], ['マカロン', 'macaron'],
  ['たこさん', 'takosan'], ['ゆず', 'yuzu'], ['みるく', 'milk'], ['あめだま', 'amedama'], ['mint', 'mint'], ['nana', 'nana'], ['Ao', 'ao'],
];
// 名前だけで通っている人
const FAN_SOLO = [
  ['切り抜き職人', 'kirinuki_shokunin'], ['アーカイブ勢', 'archive_zei'], ['社畜リスナー', 'shachiku_listener'], ['古参のうさぎ', 'kosan_usagi'],
  ['箱推しの民', 'hakooshi'], ['在宅ペンギン', 'zaitaku_pen'], ['定時で帰りたい', 'teiji_kaeritai'], ['コメント欄の住人', 'comment_juunin'],
  ['朝活リスナー', 'asakatsu'], ['通りすがりの初見', 'toorisugari'], ['ROM専のねこ', 'rom_neko'], ['夜勤明けのたぬき', 'yakin_tanuki'],
  ['作業用BGM勢', 'sagyou_bgm'], ['布教担当', 'fukyou_tantou'], ['同時視聴の民', 'doujishichou'], ['寝落ち常習犯', 'neochi'],
  ['ペンライト係', 'penlight_gakari'], ['歌枠しか勝たん', 'utawaku_only'], ['推し活貯金中', 'oshikatsu_chokin'], ['てぇてぇ見守り隊', 'teetee_mimamori'],
  ['深夜のコンビニ', 'shinya_conbini'], ['二次元に住みたい', 'nijigen_sumitai'], ['絵描きのかもめ', 'ekaki_kamome', 1], ['ファンアート描く人', 'fanart_kaku', 1],
];
const FAN_SUFFIX = ['@低浮上', '@ゆる浮上', '@推し活垢', '@アーカイブ勢', '@社会人リスナー', '@リプ不要', '@箱推し', '｜同時視聴勢', '@夜更かし', '@ROM専', '☆', '♪', '♡'];
const ARTIST_SUFFIX = ['@絵描き', '@お絵描き垢', '@イラスト練習中'];
const FAN_TAIL = ['_oshi', '_listen', '_v', '_sub', '_ch', '_rom', '_art'];
function buildFans(seed) {
  const rnd = mulberry32(seed);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const all = FAN_BASES.map(b => ({ b, solo: false })).concat(FAN_SOLO.map(b => ({ b, solo: true })));
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all.slice(0, 90).map(({ b: [base, roma, art], solo }) => {
    let name = base, artist = !!art, oshi = false;
    if (!solo) {
      const x = rnd();
      if (x < 0.1) { name += pick(ARTIST_SUFFIX); artist = true; }
      else if (x < 0.5) name += pick(FAN_SUFFIX);
      else if (x < 0.64) oshi = true;                      // 「〇〇推し」：届いた先の名前を入れる
    }
    const t = rnd();
    const tail = t < 0.55 ? '' : t < 0.75 ? '_' + String(10 + Math.floor(rnd() * 90)) : t < 0.85 ? '_' + String(1 + Math.floor(rnd() * 12)).padStart(2, '0') + String(1 + Math.floor(rnd() * 28)).padStart(2, '0') : artist ? '_art' : pick(FAN_TAIL);
    return { name, base, handle: '@' + roma + tail, artist, oshi, icon: { kind: pickFanIcon(rnd, artist), seed: Math.floor(rnd() * 2147483647) } };
  });
}
const FANS = buildFans((Math.random() * 2147483647) >>> 0);
const Fans = { recent: [] };
// ほかの事務所の架空のVtuber（外部コラボ）
const OUTSIDE_VTUBERS = [['しぐれ', 'shigure_v'], ['あまつ', 'amatsu_v'], ['ルナ', 'luna_vt'], ['ほむら', 'homura_v'], ['こがね', 'kogane_v']];
const NOTE_PR = [['ぽかぽか製菓', '新作スナック'], ['ミライ文具', '新しいボールペン'], ['ネオンゲームス', '新作スマホゲーム'], ['かもめトラベル', '温泉ツアー'],
  ['もちもちベーカリー', '季節の新作パン'], ['ほしぞらレコード', '新曲'], ['まるまる書房', '新刊'], ['ひかり家電', 'ワイヤレスイヤホン'], ['くるくる寝具', 'ふわふわ枕'], ['あおぞら飲料', 'エナジードリンク']];
// 段階ごとの「出演依頼・取材・マネージャーからの連絡」（新人に地上波の話は来ない）
const NOTE_OFFER = [null, '箱の公式番組', '箱の公式番組', 'ネット番組「深夜のタイムライン」', '大型イベント「TL FES」', '年末特番「ネットの祭典」'];
const NOTE_PRESS = [null, 'ネットの森ニュース', 'ネットの森ニュース', '配信者タイムズ', 'まいにちエンタメ', 'ウェブマガジン「ひとこと」'];
const NOTE_STAFF = [null, '配信おつかれさまでした！次の企画、一緒に考えましょう', '公式チャンネルの企画に出てもらえませんか？', '新衣装の制作が決まりました！',
  '3Dお披露目の日程が決まりました', 'ソロライブの会場が押さえられました'];
const NOTE_DM_STAGE = [null,
  ['初配信から見てます！', 'デビューおめでとうございます！', 'ファンネーム決まって嬉しい！'],
  ['切り抜きから来ました！', '歌枠、最高でした！', 'メン限入りました！'],
  ['新衣装かわいすぎます！', 'オリ曲ずっと聴いてます！', 'グッズ届きました！'],
  ['3D最高でした！', 'ライブ行きます！', 'コラボカフェ行ってきました！'],
  ['ライブで泣きました…', '地上波見ました！', '海外からも応援してます！'],
];
const NOTE_DM = ['いつも配信見てます！元気もらってます', '毎日の楽しみです。無理せずがんばってください', 'アーカイブ3回見ました', 'さっきの投稿、友達にも教えました！'];
const NOTE_TIP_MSG = ['いつもありがとう！', '応援してます！', 'さっきのナイスでした', '神回でした', '明日もがんばって！'];
// ファンが投稿を引いて送ってくる感想（投稿の種類に合わせる。4 はジョーカー）
const NOTE_QUOTE = {
  0: ['わかりすぎる…', 'の話、もっと聞きたいです'],
  1: ['てぇてぇ…', 'で元気出ました'],
  2: ['楽しみにしてます！', '待ってました！'],
  3: ['最高でした！', 'アーカイブでも見ます！'],
  4: ['すごかった…！', 'で鳥肌立ちました'],
};
const quoteDM = q => `「${q.title}」${pickOf(NOTE_QUOTE[q.suit] || NOTE_QUOTE[4])}`;

const Notify = { items: [], unread: 0, tier: 0, next: 0, first: null, lastTitle: '', quote: null };
const pickOf = arr => arr[Math.floor(Math.random() * arr.length)];
function pickWeighted(w) {
  const keys = Object.keys(w);
  let x = Math.random() * keys.reduce((a, k) => a + w[k], 0);
  for (const k of keys) { x -= w[k]; if (x < 0) return k; }
  return keys[0];
}
// 架空のアカウント（名前ごとにいつも同じアイコン）
function stableAccount([name, roma]) {
  let hsh = 7;
  for (const ch of roma) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
  return { name, handle: '@' + roma, ava: makeAvatar(mulberry32(hsh)) };
}
// ファンを1人（続けて同じ人にならないように）。「〇〇推し」の人は届いた先（あなた）の名前を入れる
function fanAccount(role, myName) {
  const pool = role === 'art' ? FANS.filter(f => f.artist) : FANS;
  let f = pickOf(pool);
  for (let k = 0; k < 6 && Fans.recent.includes(f); k++) f = pickOf(pool);
  Fans.recent = [f, ...Fans.recent].slice(0, 8);
  return f.oshi && myName ? Object.assign({}, f, { name: `${f.base}｜${myName}推し` }) : f;
}
// 箱の中の関係（あなたから見て）
function kiRelation(h, me) {
  const a = (h && h.ki) || 1, b = (me && me.ki) || 1;
  return a === b ? '同期' : a < b ? '先輩' : '後輩';
}
// コラボのお誘い：ふだんは同じ箱のメンバーから、ときどき他事務所から
function collabFrom(me) {
  const others = seats.slice(1).filter(Boolean);
  if (!others.length || Math.random() < 0.2) return { acc: stableAccount(pickOf(OUTSIDE_VTUBERS)), rel: '他事務所' };
  const h = pickOf(others);
  return { acc: h, rel: kiRelation(h, me) };
}
// 事務所の人たち（会社の人）。配信者やファンとは違う見た目：実写風の顔写真（21-staff-data.js）の四角いアイコン。写真のない運営は苗字の漢字
//   tanto 担当マネージャー：味方。助言と付き添い　／　chief チーフマネージャー：数字を見る上司。小言と圧
//   sales 営業：案件と出演依頼を持ってくる。明るくて空気を読まない　／　ops 運営：会社の公式な通達
const STAFF = {
  tanto: { name: '佐伯', role: '担当マネージャー', short: '担当', hello: '担当マネージャーの佐伯です。', helloP: 0.18, mark: '佐伯', c: '#3f7d5c', bio: 'デビューからずっと付いてくれている担当。配信はだいたい裏で見ている。迷ったときに印を付けてくれる人。' },
  chief: { name: '郷田', role: 'チーフマネージャー', short: 'チーフ', hello: 'チーフマネージャーの郷田です。', helloP: 0.18, mark: '郷田', c: '#7a4b2a', bio: '箱ぜんたいの数字を見ている上司。登録者と同接の表を毎朝ひらく。連絡が来るときは、だいたい良くない話。' },
  sales: { name: '日比野', role: '営業', short: '営業', helloP: 1, mark: '日比野', c: '#2f5f9e', hello: '営業の日比野です！ ', bio: '案件と出演依頼を取ってくる営業。いつも明るい。こちらの今月の空気は、あまり読まない。' },   // 毎回かならず名乗る
  ops: { name: '運営事務局', role: '', mark: '運営', c: '#4a4660' },
};
const STAFF_OF_KIND = { staff: 'tanto', tanto: 'tanto', nag: 'chief', micro: 'chief', peak: 'chief', pr: 'sales', offer: 'sales', sales: 'sales', company: 'ops' };
// 事務所の人のふだんの連絡：直前に使った文の形は避ける（会社名だけ違う同じ文が続かないように、数字と「」の中身を除いて覚える）
const NoteSeen = [];
function noteFresh(list) {
  const key = t => t.replace(/「[^」]*」/g, '「」').replace(/^[^、！。]*?(さん|から|の|、)/, '');
  const f = list.filter(t => !NoteSeen.includes(key(t)));
  const t = pickOf(f.length ? f : list);
  NoteSeen.push(key(t)); if (NoteSeen.length > 16) NoteSeen.shift();
  return t;
}
// 「…」を取り除いて、句読点を整える。前後が文になっていれば「。」でつなぐ
function straightText(t) {
  let s = String(t).replace(/…+/g, (m, i, all) => {
    const prev = all[i - 1] || '', next = all[i + m.length] || '';
    if (!prev || !next || /[。、！？!?\s」）]/.test(next) || /[。、！？!?\s「（]/.test(prev)) return '';
    return '。';
  });
  s = s.replace(/^[\s。、]+/, '').replace(/。{2,}/g, '。').replace(/、。/g, '。').trim();
  return s || String(t).replace(/…+/g, '');
}
function makeNote(kind, o = {}) {
  const me = dyn ? playerHouse(dyn) : null;
  const myName = me ? me.name : 'あなた';
  const stage = ownerStage(me);
  const n = { kind, gen: dyn ? dyn.gen : 1, from: null, rel: '', logo: null, mark: '', text: '' };
  const fromStaff = () => { const S = STAFF[STAFF_OF_KIND[kind] || 'tanto']; n.staff = STAFF_OF_KIND[kind] || 'tanto'; n.logo = S.short ? `${S.name}（${S.short}）` : `${AGENCY} ${S.name}`; n.mark = S.mark; };
  if (kind === 'dm') {
    n.from = fanAccount('dm', myName);
    const pool = NOTE_DM.concat(NOTE_DM_STAGE[stage], NOTE_DM_STAGE[stage]);
    const q = !o.text && Notify.quote && Math.random() < 0.35 ? Notify.quote : null;
    if (q) Notify.quote = null;   // 同じ投稿への感想は一度だけ
    n.text = o.text || (q ? quoteDM(q) : pickOf(pool));
  } else if (kind === 'collab') {
    const c = collabFrom(me);
    n.from = c.acc; n.rel = c.rel;
    const lines = c.rel === '他事務所' ? [`${AGENCY}さんとのコラボ、ぜひお願いしたいです！`, '事務所の垣根を越えてコラボしませんか？']
      : c.rel === '先輩' ? ['今度コラボしない？企画考えてるんだ', '先輩として、一緒に配信やりたいな']
        : c.rel === '後輩' ? [`${myName}先輩、コラボしてください！`, '先輩、ゲーム教えてもらえませんか？']
          : ['同期コラボ、またやろう！', '同期でオフコラボしない？'];
    if (stage >= 4) lines.push('大型コラボのメンバーに入ってもらえませんか？');
    n.text = pickOf(lines);
  } else if (kind === 'pr') {
    const [co, item] = pickOf(NOTE_PR);
    fromStaff(); n.text = noteFresh(SALES_PR_LINES(co, item));
  } else if (kind === 'art') {
    n.from = fanAccount('art', myName);
    n.text = pickOf(['ファンアートを描きました！見てもらえたら嬉しいです', `${myName}さんの絵、描きました！`, 'この前の配信の名場面を描きました！']);
  } else if (kind === 'tip') {
    n.from = fanAccount('tip', myName);
    const yen = pickOf(stage >= 4 ? [1000, 2000, 5000, 10000] : stage >= 2 ? [300, 500, 1000, 2000] : [100, 300, 500]);
    const tm = pickOf(NOTE_TIP_MSG);
    n.text = `¥${yen.toLocaleString('ja-JP')}「${tm}」`;
    if (typeof statsTip === 'function') statsTip(dyn.houses.find(h => h.isPlayer), n.from && n.from.name || 'ファン', yen, tm);
  } else if (kind === 'offer') {
    fromStaff(); n.text = noteFresh(SALES_OFFER_LINES(NOTE_OFFER[stage]));
  } else if (kind === 'press') {
    const m = NOTE_PRESS[stage];
    n.logo = m; n.mark = m.charAt(0); n.text = `${m}です。インタビューのお願いです`;
  } else if (kind === 'staff') {
    fromStaff(); n.text = noteFresh(STAFF_LINES[stage] || [NOTE_STAFF[stage]]);
  } else if (kind === 'nag' || kind === 'micro' || kind === 'peak' || kind === 'tanto' || kind === 'sales' || kind === 'company') {
    fromStaff();
  }
  if (o.text && kind !== 'dm') n.text = o.text;
  const S = n.staff && STAFF[n.staff];
  if (n.staff === 'chief' && n.text) n.text = straightText(n.text);     // 郷田は「…」を使わない（どの配列から来た文でも、ここで必ず取り除く）
  if (kind === 'company' || (n.text && NOTE_GRAVE.has(n.text))) n.grave = true;      // 叱責・処分の連絡（開いて「了解」を押すまで消せない）
  if (n.staff && n.text) n.text = worldText(n.text);     // 札遊びの言葉を、配信とSNSの言葉に（37-worldtext.js）
  // 名前は「佐伯（担当）」の短い形。担当とチーフはたまに名乗る。営業は毎回かならず名乗る
  if (S && S.hello && n.text && !n.text.startsWith(S.hello) && !/^[…（]/.test(n.text) && !o.noHello && Math.random() < (S.helloP || 0)) n.text = S.hello + n.text;
  return n;
}
function noteHTML(n, when) {
  const K = NOTE_KIND[n.kind];
  const SP = n.staff && typeof STAFF_PHOTO !== 'undefined' ? STAFF_PHOTO[n.staff] : null;       // 顔写真のある人は写真、ない人（運営）は苗字の漢字
  const pic = n.from ? (n.from.icon ? fanImg(n.from, 'nt-ava') : avaImg(n.from, 'happy', 'nt-ava'))
    : SP ? `<img class="nt-logo staff photo" src="${SP}" alt="">`
      : `<span class="nt-logo${n.staff ? ' staff n' + Math.min(3, (n.mark || '').length) : ''}"${n.staff ? ` style="--sc:${STAFF[n.staff].c}"` : ''}>${esc(n.mark || (n.logo || '?').replace(/^.*「/, '').charAt(0))}</span>`;
  const who = n.from ? `${esc(n.from.name)}<small>${esc(n.from.handle)}${n.rel ? '・' + esc(n.rel) : ''}</small>` : esc(n.logo || '');
  return `<div class="nt-head"><span class="nt-kind">${K.label}</span><span class="nt-time">${when || 'たった今'}</span></div>`
    + `<div class="nt-body">${pic}<div class="nt-txt"><b>${who}</b><span>${esc(n.text)}</span></div></div>`;
}
// 事務所の人からの連絡は、社内チャットのダイレクトメッセージとして出す（ワークスペース名・四角い顔・在席の丸・役職・時刻・リアクション）
function noteWorkHTML(n) {
  const S = STAFF[n.staff], SP = typeof STAFF_PHOTO !== 'undefined' ? STAFF_PHOTO[n.staff] : null;
  const d = new Date(), time = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  const pic = SP ? `<img class="ws-ava" src="${SP}" alt="">` : `<span class="ws-ava mark" style="--sc:${S.c}">${esc((S.mark || S.name).slice(0, 2))}</span>`;
  return `<div class="ws-head"><span class="ws-icon" aria-hidden="true">9</span><span class="ws-name">${AGENCY}</span><span class="ws-sep" aria-hidden="true">›</span><span class="ws-ch">ダイレクトメッセージ</span><span class="ws-time">${time}</span></div>`
    + `<div class="ws-body"><span class="ws-pic">${pic}<i class="ws-on" aria-hidden="true"></i></span><div class="ws-msg"><div class="ws-who"><b>${esc(S.name)}</b>${S.role ? `<small>${esc(S.role)}</small>` : '<small>事務局</small>'}</div><p class="ws-text">${esc(n.text)}</p></div></div>`
    + `<div class="ws-foot"><button class="ws-react" type="button" aria-label="了解のリアクションをつける"><span aria-hidden="true">👍</span><b>了解</b></button></div>`;
}
// ファン・メンバー・外の人からの連絡は、SNS（tl.local）のダイレクトメッセージとして出す（丸い顔・@ハンドル・吹き出し・いいね）
function noteSnsHTML(n) {
  const K = NOTE_KIND[n.kind];
  const d = new Date(), time = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  const pic = n.from ? (n.from.icon ? fanImg(n.from, 'sn-ava') : avaImg(n.from, 'happy', 'sn-ava'))
    : `<span class="sn-ava mark">${esc(n.mark || (n.logo || '?').replace(/^.*「/, '').charAt(0))}</span>`;
  const name = n.from ? esc(n.from.name) : esc(n.logo || '');
  const sub = n.from ? `${esc(n.from.handle || '')}${n.rel ? '・' + esc(n.rel) : ''}` : '';
  return `<div class="sn-head"><span class="sn-icon" aria-hidden="true">tl</span><span class="sn-site">tl.local</span><span class="ws-sep" aria-hidden="true">›</span><span>メッセージ</span>${K.label ? `<span class="sn-kind">${esc(K.label)}</span>` : ''}<span class="ws-time">${time}</span></div>`
    + `<div class="sn-body">${pic}<div class="sn-msg"><div class="sn-who"><b>${name}</b>${sub ? `<small>${sub}</small>` : ''}</div><p class="sn-bub">${esc(n.text)}</p></div>`
    + `</div><div class="sn-foot"><button class="sn-like" type="button" aria-label="いいねをつける"><svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><path d="M10 17s-6.5-3.9-6.5-8.3A3.5 3.5 0 0 1 10 6.6a3.5 3.5 0 0 1 6.5 2.1C16.5 13.1 10 17 10 17z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><b>いいね</b></button></div>`;
}
// 届いたDMの出方（見た目は page.html の「通知（DM）・投げ銭のカード・通知の一覧」の区画）
//   ・まず全文が読める幅で出て（.peek）、読める時間がたったら、コメント欄の上の束に収納される（.side。札を出している場を隠さない）
//   ・束のDMは、タップするだけで 👍／♥ がついて消える。コメント欄のない画面（スマホを横にしたとき）では自分の欄のすぐ上に積み、長いものはタップで開く
//   ・叱責と運営の連絡（grave）だけは、開いたまま届く。開いて「了解」を押すまで消せない
//   ・チーフと運営のDMは、既読をつけるまで残る（「見られている」圧）。ほかは数秒で消える
//   ・開いているのは1件だけ。積むのは NOTE_STACK_MAX 件まで
const NOTE_STACK_MAX = 3;
function noteMiniHTML(n) {
  const S = n.staff && STAFF[n.staff], SP = S && typeof STAFF_PHOTO !== 'undefined' ? STAFF_PHOTO[n.staff] : null;
  const pic = SP ? `<img class="mn-ava sq" src="${SP}" alt="">`
    : S ? `<span class="mn-ava sq mark" style="--sc:${S.c}">${esc((S.mark || S.name).slice(0, 1))}</span>`
      : n.from ? (n.from.icon ? fanImg(n.from, 'mn-ava') : avaImg(n.from, 'happy', 'mn-ava'))
        : `<span class="mn-ava mark">${esc(n.mark || (n.logo || '?').replace(/^.*「/, '').charAt(0))}</span>`;
  const name = S ? S.name : n.from ? n.from.name : (n.logo || '');
  return `${pic}<span class="mn-t"><b>${esc(name)}</b>${esc(n.text)}</span><i class="mn-dot" aria-hidden="true"></i><i class="mn-re" aria-hidden="true">${S ? '👍' : '♥'}</i><i class="mn-open" aria-hidden="true">開く</i>`;
}
// DM1件ぶんの予約（タイマー）は、かならずここを通す：要素に名前つきで持ち、同じ名前は上書き、DMが消えるときに全部止める
// （消えたDMや、もう別の状態になったDMに、古い予約が触らないようにする）
function noteLater(el, name, ms, fn) {
  const T = el._t || (el._t = {});
  clearTimeout(T[name]);
  T[name] = setTimeout(() => { delete T[name]; if (el.isConnected && !el.classList.contains('out')) fn(); }, ms);
}
function noteCancel(el, name) { if (el._t && el._t[name]) { clearTimeout(el._t[name]); delete el._t[name]; } }
function noteTimersOff(el) { if (el._t) { for (const k in el._t) clearTimeout(el._t[k]); el._t = {}; } }
function noteBusy() {          // いまは大きく出さないほうがよいか
  return $('me').classList.contains('myturn') || document.body.classList.contains('tipcard') || !!document.querySelector('#notes .note:not(.mini):not(.out)');
}
function noteCollapse(el) { if (el && el.isConnected && !el.classList.contains('out')) { el.classList.add('mini'); el.classList.remove('peek'); noteCancel(el, 'peek'); noteMiniMark(el); } }
// 畳んだDM：本文が2行に収まっていれば、タップ1回でそのまま反応（👍／♥）をつけられる（.quick）。収まっていなければ、タップで開く（.more）
function noteMiniMark(el) {
  const mark = () => {
    const t = el.querySelector('.mn-t');
    if (!t || !el.isConnected || !el.classList.contains('mini')) return;
    const more = el.classList.contains('grave') || t.scrollHeight > t.clientHeight + 2;
    el.classList.toggle('more', more); el.classList.toggle('quick', !more);
  };
  requestAnimationFrame(mark); noteLater(el, 'mark1', 320, mark); noteLater(el, 'mark2', 900, mark);      // 折り返しが落ち着いてからも測り直す
}
function noteQuickReact(el) {
  Notify.seenAt = performance.now();
  el.classList.add('reacted');
  Sound.resume(); Sound.play('select');
  noteLater(el, 'bye', 560, () => dismissToast(el));
}
function noteCollapseAll(except) { for (const o of document.querySelectorAll('#notes .note:not(.mini)')) if (o !== except) noteCollapse(o); }
function noteExpand(el) {
  noteCollapseAll(el);
  el.classList.remove('mini'); el.classList.add('opened');
  noteCancel(el, 'peek');
  if (!el.classList.contains('grave')) noteLater(el, 'peek', 6500, () => noteCollapse(el));          // 開きっぱなしにはしない（叱責は「了解」を押すまで開いたまま）
}
// 問題を起こしたときの連絡（反則上がり・覇権を逃した・卒業の対象）。grave(text) で印をつけた文と、運営からの連絡すべて
const NOTE_GRAVE = new Set();
function grave(text) { if (text) NOTE_GRAVE.add(text); return text; }
// 積む順（下ほど大事。自分の欄に近い側）：郷田・運営 → 佐伯 → 営業 → 投げ銭のカード → ほかのDM
function notePrio(n) { return n.staff === 'chief' || n.staff === 'ops' ? 0 : n.staff === 'tanto' ? 1 : n.staff === 'sales' ? 2 : 4; }
const NOTE_TIP_PRIO = 3;
function showToast(n) {
  const box = $('notes');
  if (!box || !spd()) return;
  const K = NOTE_KIND[n.kind];
  const el = document.createElement('div');
  el.className = 'note' + (K.cls ? ' ' + K.cls : '');
  el.style.setProperty('--nc', K.c);
  const work = !!(n.staff && STAFF[n.staff]);
  el.classList.add(work ? 'ws' : 'sn');
  const stay = !!n.grave || (!n.quiet && (n.staff === 'chief' || n.staff === 'ops'));      // 既読をつけるまで残る
  if (n.grave) el.classList.add('grave', 'stay');
  if (stay) el.classList.add('stay');
  el._prio = notePrio(n); el.style.order = 10 - el._prio;
  el.innerHTML = `<div class="nt-mini">${noteMiniHTML(n)}</div><div class="nt-full">${work ? noteWorkHTML(n) : noteSnsHTML(n)}</div>`;
  el.addEventListener('click', e => {
    if (el.classList.contains('mini')) {                                  // 畳んだDM：収まっていればその場で反応、収まっていなければ開く
      if (el.classList.contains('reacted')) return;
      const t = el.querySelector('.mn-t');
      // コメント欄の上に積まれたDM：タップするだけで 👍／♥ がついて消える（開かない）。叱責だけは、タップで開いて「了解」を押す
      const stacked = $('notes').classList.contains('side') && !el.classList.contains('grave');
      if (stacked) noteQuickReact(el);
      else if (el.classList.contains('grave') || (t && t.scrollHeight > t.clientHeight + 2)) noteExpand(el); else noteQuickReact(el);
      return;
    }
    Notify.seenAt = performance.now();
    const like = e.target.closest && e.target.closest('.sn-like');
    if (like && !like.classList.contains('on')) {      // いいねをつけてから閉じる
      like.classList.add('on');
      Sound.resume(); Sound.play('select');
      noteLater(el, 'bye', 520, () => dismissToast(el));
      return;
    }
    const r = e.target.closest && e.target.closest('.ws-react');
    if (r && !r.classList.contains('on')) {          // リアクションをつけてから閉じる
      r.classList.add('on'); r.querySelector('b').textContent = '1';
      Sound.resume(); Sound.play('select');
      noteLater(el, 'bye', 520, () => dismissToast(el));
      return;
    }
    if (el.classList.contains('grave')) return;          // 叱責は、カードをタップしただけでは消えない（「了解」を押す）
    dismissToast(el);
  });
  if (n.grave) { if ($('me').classList.contains('myturn')) el.classList.add('mini'); else noteCollapseAll(el); }      // 叱責：開いたまま届く（自分の番のあいだだけ畳んで届く）
  else {
    // まず全文が読める幅（2行くらい）で出て、読める時間がたったら、コメント欄の上に収納される
    el.classList.add('mini', 'peek');
    const len = String(n.text || '').length;
    noteLater(el, 'peek', Math.max(0.5, spd() || 1) * Math.min(4600, (n.quiet ? 1300 : 1700) + len * 45), () => { el.classList.remove('peek'); noteMiniMark(el); });
  }
  box.append(el);                                    // 新しいものがいちばん下（自分の欄に近い側）
  if (el.classList.contains('mini')) noteMiniMark(el);
  // 積むのは NOTE_STACK_MAX 件まで。あふれたら、残さなくてよい古いものから消す
  const live = [...box.children].filter(c => c.classList.contains('note') && !c.classList.contains('out'));
  for (let over = live.length - NOTE_STACK_MAX; over > 0; over--) {
    // 大事でないものから（同じなら古いものから）。既読待ちのものは最後まで残す
    const cand = live.filter(c => c !== el && c.isConnected && !c.classList.contains('out')).sort((x, y) => (x.classList.contains('stay') - y.classList.contains('stay')) || (y._prio - x._prio));
    const old = cand[0];
    if (old) { noteTimersOff(old); old.classList.add('out'); old.remove(); }
  }
  noteFit(box);
  noteLater(el, 'fit', 380, tipFit);                  // せり上がる動きが終わってから、投げ銭のカードの位置を測り直す
  // 既読を待たないDMは、時間がたつと消える（開いている最中なら、もう少し待つ）
  if (!stay) noteLater(el, 'life', n.quiet ? 3200 : (K.dur || 5600) + 1500, () => { if (el.classList.contains('mini')) dismissToast(el); else noteLater(el, 'life', 2500, () => dismissToast(el)); });
}
// DMの置き場所を測る。コメント欄が出ている画面では、つねにコメント欄の上（.side）。出ていない画面では、自分の欄のすぐ上
// （そのとき投げ銭のカードと重なるなら、DMを下のままにして、投げ銭のカードをその上に乗せる：tipFit）
function noteFit(box) {
  box = box || $('notes');
  if (!box) return;
  const d = $('dock'), r = d && !d.hidden ? d.getBoundingClientRect() : null;
  const anchor = r && r.height > 0 ? r.top : innerHeight * 0.74;
  box.style.setProperty('--note-bottom', Math.max(8, Math.round(innerHeight - anchor + 6)) + 'px');
  const chat = $('liveChat'), cr = chat && !chat.hidden ? chat.getBoundingClientRect() : null;
  const side = !!cr && cr.width >= 90 && cr.height >= 120;
  if (side) {
    box.style.setProperty('--side-left', Math.round(cr.left + 2) + 'px');
    box.style.setProperty('--side-w', Math.round(cr.width - 4) + 'px');
    box.style.setProperty('--side-bottom', Math.max(8, Math.round(innerHeight - cr.bottom + 4)) + 'px');
  }
  if (box.classList.contains('side') !== side) { box.classList.toggle('side', side); for (const m of box.querySelectorAll('.note.mini')) noteMiniMark(m); }
  tipFit();
}
// 投げ銭のカードの位置：DMの積み重ねの中の「投げ銭の段」に重ねる（営業のDMより上、ほかのDMより下）。
// #notes の中に同じ高さの空き（.tip-slot）を置いて場所を取り、カード本体をその上に合わせる
function tipFit() {
  const el = $('tipCard'), box = $('notes');
  if (!box) return;
  let slot = box.querySelector('.tip-slot');
  if (!el || el.hidden || !el.parentElement) { if (slot) slot.remove(); return; }
  // DMがコメント欄の上に移っているあいだ：投げ銭のカードは元の位置（自分の欄のすぐ上）のまま。DMの束は、カードに重ならない高さまで上げる
  if (box.classList.contains('side')) {
    if (slot) slot.remove();
    el.style.bottom = '';
    const tr = el.getBoundingClientRect(), chat = $('liveChat'), cr = chat ? chat.getBoundingClientRect() : null;
    if (tr.height > 0 && cr) box.style.setProperty('--side-bottom', Math.max(8, Math.round(innerHeight - Math.min(cr.bottom, tr.top) + 4)) + 'px');
    return;
  }
  if (!slot) { slot = document.createElement('div'); slot.className = 'tip-slot'; slot.style.order = 10 - NOTE_TIP_PRIO; box.append(slot); }
  const h = Math.round(el.getBoundingClientRect().height);
  if (slot._h !== h) { slot._h = h; slot.style.height = h + 'px'; }
  const host = el.parentElement.getBoundingClientRect(), sr = slot.getBoundingClientRect();
  el.style.bottom = Math.round(host.bottom - sr.bottom) + 'px';
}
if (typeof ResizeObserver !== 'undefined') window.addEventListener('DOMContentLoaded', () => { const b = $('notes'); if (b) new ResizeObserver(() => tipFit()).observe(b); });
function dismissToast(el) {
  if (!el.isConnected || el.classList.contains('out')) return;
  noteTimersOff(el);
  el.classList.add('out');
  setTimeout(() => { el.remove(); noteFit(); }, 320);      // 消える動きのあとに取り除く（予約はもう全部止めてあるので、ここだけは noteLater を通さない）
}
// 連絡を「少しあとで届ける」予約は、かならずここを通す：題名画面に戻ったら（notifyReset）、残っている予約は捨てる（前の対局の連絡が、次の対局に届かないように）
function notifyLater(ms, fn) { const tok = Notify.tok || 0; setTimeout(() => { if (tok === (Notify.tok || 0)) fn(); }, ms); }
// 企画会議（手札の交換）のあいだは、郷田の会議の連絡だけを出す。ほかの連絡は預かっておき、会議が終わってから順に届ける
function meetingBegin() { Notify.meeting = true; Notify.held = []; if (typeof noteCollapseAll === 'function') noteCollapseAll(); }
function meetingEnd(drop) {
  if (!Notify.meeting) return;
  Notify.meeting = false;
  const held = Notify.held || []; Notify.held = [];
  if (drop) return;
  held.forEach((n, i) => notifyLater(700 + i * 900, () => { if (Flow.inGame) pushNote(n); }));      // 届ける前に次の会議が始まったら、pushNote がまた預かる
}
function pushNote(n) {
  if (Notify.meeting && !n.meeting) { if (Notify.held.length < 6) Notify.held.push(n); return; }
  Notify.items.unshift(n);
  if (Notify.items.length > 40) Notify.items.length = 40;
  const open = $('inbox') && !$('inbox').hidden;
  Notify.unread = open ? 0 : Notify.unread + (n.quiet ? 0 : 1);      // 受信箱を開いていれば既読。毎ターンの助言は数えない
  updateBell();
  showToast(n);
  Sound.play(NOTE_KIND[n.kind].snd || 'dm');
  if (open) renderInbox();
}
function updateBell() {
  const b = $('bellN');
  if (!b) return;
  b.textContent = Notify.unread > 99 ? '99+' : Notify.unread;
  b.hidden = !Notify.unread;
  $('btnInbox').classList.toggle('has', Notify.unread > 0);
}
// 受信箱（ベルを押すと開く）
// 事務所の人のカード（通知一覧で、その人の通知を押すと出る。全身の写真・名前・役・ひとこと）
function staffHasCard(k) { return !!(k && typeof STAFF_BODY !== 'undefined' && STAFF_BODY[k]); }
function openStaffCard(k) {
  if (!staffHasCard(k)) return;
  closeStaffCard();
  const S = STAFF[k], el = document.createElement('div');
  el.id = 'staffCard'; el.className = 'staff-card';
  el.innerHTML = `<div class="sc-box" role="dialog" aria-label="${esc(S.name)}"><img class="sc-body" src="${STAFF_BODY[k]}" alt="">`
    + `<div class="sc-txt"><small>YOI-NO-9CHI</small><b>${esc(S.name)}</b><i style="--sc:${S.c}">${esc(S.role)}</i><p>${esc(S.bio || '')}</p><span class="sc-close">とじる</span></div></div>`;
  el.addEventListener('click', closeStaffCard);
  document.body.appendChild(el);
}
function closeStaffCard() { const el = $('staffCard'); if (el) el.remove(); }
function renderInbox() {
  const L = $('inboxList');
  if (L && !L.dataset.wired) { L.dataset.wired = '1'; L.addEventListener('click', e => { const li = e.target.closest('li[data-staff]'); if (li) openStaffCard(li.dataset.staff); }); }
  const list = $('inboxList');
  if (!Notify.items.length) {
    list.innerHTML = `<li class="nt-empty">まだ通知はありません。<br>人気者になると、DMやコラボのお誘いが届くようになります。</li>`;
    return;
  }
  list.innerHTML = Notify.items.map(n => `<li class="note in${NOTE_KIND[n.kind].cls ? ' ' + NOTE_KIND[n.kind].cls : ''}${staffHasCard(n.staff) ? ' has-card' : ''}"${staffHasCard(n.staff) ? ` data-staff="${n.staff}"` : ''} style="--nc:${NOTE_KIND[n.kind].c}">${noteHTML(n, `${n.gen}ヶ月目`)}</li>`).join('');
}
function toggleInbox(open) {
  const p = $('inbox');
  const want = open == null ? p.hidden : open;
  p.hidden = !want;
  $('btnInbox').setAttribute('aria-expanded', String(want));
  if (want) { renderInbox(); Notify.unread = 0; updateBell(); Notify.seenAt = performance.now(); }
}
// 人気度：前の月の順位（覇権 2・人気者 1・それ以外 0）
function notifyTier() {
  const h = dyn && playerHouse(dyn);
  return h && h.lastTitle === '大富豪' ? 2 : h && h.lastTitle === '富豪' ? 1 : 0;
}
function notifyReset() { Notify.tok = (Notify.tok || 0) + 1; Notify.items = []; Notify.unread = 0; Notify.lastTitle = ''; Notify.quote = null; updateBell(); const b = $('notes'); if (b) b.innerHTML = ''; }
// 月の始まり：人気者・覇権なら、ほどなく最初の通知が届く
function notifyMonthStart() {
  Notify.tier = notifyTier();
  Notify.quote = null;
  Notify.first = Notify.tier === 2 ? pickOf(['offer', 'press', 'pr', 'staff']) : Notify.tier === 1 ? pickOf(['collab', 'dm']) : null;
  Notify.next = performance.now() + (Notify.tier === 2 ? 5000 : 9000) + Math.random() * 4000;
  const b = $('notes');
  if (b) b.innerHTML = '';
}
function notifyActive() {
  return Flow.inGame && game && !game.finished && !Flow.paused && !Flow.skip && !window.__ff && !anyOverlayOpen();
}
// 毎フレーム：人気者は20〜30秒に1件くらい、覇権は10〜20秒に1件くらい
function notifyTick(now) {
  if (!Notify.tier || !notifyActive() || now < Notify.next) return;
  Notify.next = now + (Notify.tier === 2 ? 9000 + Math.random() * 10000 : 18000 + Math.random() * 14000);
  let kind = Notify.first || pickWeighted(NOTE_WEIGHTS[Notify.tier]);
  if (kind === 'staff' && Pressure.on) kind = 'dm';     // 卒業の危機の月に、マネージャーの明るい連絡は来ない
  Notify.first = null;
  pushNote(makeNote(kind));
}
// あなたの投稿：大きな投稿には反応が届きやすい
function notifyOnPost(play, rev, eff, owner) {
  Notify.lastTitle = playTitle(play, owner);
  const top = playTopCard(play);
  // 感想が届くのは、ある程度の大きさの投稿だけ（「配信お休みします」に「最高でした」は来ない）
  if (!top || top.r - 3 >= 5) Notify.quote = { title: Notify.lastTitle, suit: top ? top.s : 4 };
  if (!Notify.tier || !notifyActive()) return;
  const big = !top || postStrength(top.r, rev) >= 10 || (eff && (eff.eightCut || eff.revolution !== undefined || eff.spade3));
  if (!big || Math.random() > 0.45) return;
  const kind = Math.random() < 0.7 ? 'dm' : 'tip';
  notifyLater(1400, () => { if (notifyActive()) pushNote(makeNote(kind, kind === 'dm' ? { text: `「${Notify.lastTitle}」バズってますね！` } : {})); });
  Notify.next = Math.max(Notify.next, performance.now() + 6000);
}
// 1位であがった・登録者の節目：人気に関係なくお祝いが届く
function notifyCongrats(text) {
  if (!Flow.inGame || Flow.skip || window.__ff) return;
  notifyLater(1500, () => { if (Flow.inGame) pushNote(makeNote('dm', { text })); });
}
// 1位であがった月：ファンから（順位やゲームのことではなく、配信者としての今月の活躍を）
const NOTE_TOP_SMALL = ['今月の配信、ぜんぶ見ました！', '最近TLでよく流れてきます！', '今月も楽しかった！来月も楽しみにしてます', '切り抜きで今月の名場面まとめ見ました！', '今月、友達にも布教しました！'];
const NOTE_TOP_BIG = ['今月もたくさんトレンド入りしてましたね！', '最近どこを見ても名前を見かけます！', '今月の配信、神回ばっかりでした！', '今月のTL、ほぼ話題さらってましたね', '今月も楽しかった！来月も楽しみにしてます'];
function notifyTopMonth() {
  const me = dyn && playerHouse(dyn);
  notifyCongrats(pickOf(ownerStage(me) >= 3 ? NOTE_TOP_BIG : NOTE_TOP_SMALL));
}
