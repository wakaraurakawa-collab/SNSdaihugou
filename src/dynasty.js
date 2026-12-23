// ================================================================
//  Vtuber事務所の箱の中：月日・勢い・登録者（followers）・卒業・箱の時期
//  1局 = 1ヶ月（gen が月の番号）。順位で勢い（power）が増減し、0以下で卒業。箱の時期ごとに人数が増減する。
//  登録者は投稿（札を出す）のたびに積み上がる別の数字。登録者が多くても勢いがなければオワコン。
//  同じ月にデビューした人は同じ「期生」（ki）。最初の4人が1期生
// ================================================================
const AGENCY = 'YOI-NO-9CHI';     // 架空の事務所。読みは「よいのくち」（宵の口。く→9。旧名：ネオンボックス → カード8ウス）。数字で終わるので、後ろに期生などの数字を続けるときは空白を入れる
const START_POWER = 10;
const MAX_POWER = 25;
const UPKEEP = 1;            // 毎月、マンネリで落ちる勢い
const MIN_HOUSES = 3;
const MAX_HOUSES = 7;

// 時期（箱の流れ）で変わるのは、箱の人数の目安・新しい期生のデビュー・文面だけ。
// 大富豪のルールと、勢い・登録者の増減は、どの時期も同じ（v16 で時期ごとの補正をやめた）。
// 例外は最初の2ヶ月（1期生デビュー）だけ：マンネリの −1 がない。ここは流れが変わって入る時期ではない
const ERA_DEFS = {
  dawn: {
    name: '1期生デビュー', en: 'DEBUT', target: [4, 4], entrants: [9, 10], dur: [2, 2], weight: 0, upkeep: 0,
    desc: '事務所の旗揚げ。同期4人が注目を奪い合う、物語のはじまり。デビューしたての2ヶ月は、マンネリで勢いが落ちない。',
  },
  rivals: {
    name: '後輩デビューラッシュ', en: 'RUSH', target: [6, 7], entrants: [6, 8], dur: [3, 4], weight: 3,
    desc: '新しい期生が次々とデビューする。箱は賑わい、先輩と後輩の勢力図が揺れ動く。',
  },
  oligarchy: {
    name: '看板の時代', en: 'ACES', target: [3, 3], entrants: null, dur: [3, 4], weight: 3,
    desc: '注目が箱の看板に集まる。新しい期生はデビューせず、いまいるメンバーだけの勝負になる。',
  },
  peace: {
    name: 'てぇてぇ期', en: 'CHILL', target: [4, 5], entrants: [7, 9], dur: [3, 3], weight: 2,
    desc: 'オフコラボやお泊まり会で箱が仲良しな時期。タイムラインは仲良しの話題であふれる。',
  },
  revolution: {
    name: 'アルゴリズム激変期', en: 'SHAKE-UP', target: [5, 5], entrants: [6, 8], dur: [3, 3], weight: 2,
    desc: '切り抜きやショート動画で流行りが入れ替わる。おすすめの並びが読めない、落ち着かない時期。',
  },
  plague: {
    name: 'ブームの冬', en: 'WINTER', target: [3, 4], entrants: null, dur: [2, 2], weight: 1,
    desc: 'Vtuberブームがひと息つく。新しい期生はデビューせず、箱は静かになる。',
  },
};

// ---------- フォロワー：投稿するたびに積み上がる数字（勢いとは別） ----------
// 1投稿で増える数 ＝ 札の強さで決まる分（新人でも伸びる）＋ いまのフォロワーに比例する分（大きいほど届く）
// 強さは「いまの強さの並び」で数える（革命・11バック中は 3 がいちばん伸びる）
// 登録者の規模：v18 で全体を 100 倍にした（デビュー月で十数万、1年で数百万）。伸び方の形は前と同じで、上のほうだけ sat で頭打ちを早めている
const FOL_K = 100;
const FOL = { a: 2 * FOL_K, ka: 1.55, b: 0.0006, kb: 1.38, sat: 1e7 };
const FOL_TITLE = { '大富豪': 0.08, '富豪': 0.04, '平民': 0, '貧民': -0.03, '大貧民': -0.06 };
function startFollowers(rnd, kind) {
  if (kind === 'player') return 0;                                          // はじめてのアカウント
  if (kind === 'entrant') return Math.round(FOL_K * 150 * Math.pow(4000 / 150, rnd()));  // 1.5万〜40万（よそのSNSから来た人も）
  return FOL_K * (20 + Math.floor(rnd() * 480));
}
// 札1枚の強さ：3〜2 が 0〜12、ジョーカーは 13
function postStrength(rank, rev) {
  if (rank === 16) return 13;
  const i = rank - 3;
  return rev ? 12 - i : i;
}
function followerUnit(F, s) {
  return FOL.a * Math.pow(FOL.ka, s) + F / (1 + F / FOL.sat) * FOL.b * Math.pow(FOL.kb, s);
}
// 1つの投稿（出し方）で増えるフォロワー。rev はその投稿を出す前の強さの並び、eff は投稿の効果
function followerGain(F, play, rev, eff, rnd) {
  rnd = rnd || Math.random;
  F = Math.max(0, F || 0);
  eff = eff || {};
  let g = 0;
  play.cards.forEach((c, k) => {
    let s = postStrength(play.type === 'seq' ? play.rank + k : play.rank, rev);
    if (eff.eightCut) s = Math.max(s, 10);      // VIRAL：8切りはバズる
    if (eff.spade3) s = 13.5;                    // ジョーカーを論破した
    g += followerUnit(F, s);
  });
  if (play.cards.length > 1) g *= 1 + 0.15 * (play.cards.length - 1);   // まとめて投稿すると目立つ
  if (eff.revolution !== undefined) g += 2 * followerUnit(F, 12);       // アルゴリズムを動かした
  return Math.max(1, Math.round(g * (0.85 + rnd() * 0.3)));
}
// 月末の順位での増減（割合）。オワコンが続くとフォロー解除が増える
function followerRate(title, streak, E) {
  let r = FOL_TITLE[title] || 0;
  if (title === '大貧民') r = -Math.min(0.2, 0.06 + 0.03 * Math.max(0, streak - 1));
  if (E && E.mild) r /= 2;
  if (E && E.drain) r -= 0.05;
  return r;
}
// ---------- 投稿の規模の段階：本人の活動月数と登録者数の低いほう ----------
// ① 初配信期 ② 駆け出し ③ 中堅 ④ 人気 ⑤ 看板。3期生以降は、箱が大きくなっているぶん1段上から始まる
const STAGE_NAMES = ['', '初配信期', '駆け出し', '中堅', '人気', '看板'];
const STAGE_AGE = [1, 3, 7, 13, 25];          // この活動月数から ①②③④⑤
const STAGE_FOL = [0, 1e5, 1e6, 4e6, 8e6];   // この登録者数から ①②③④⑤
function careerStage(age, followers, ki) {
  let a = 1, f = 1;
  for (let k = 1; k < 5; k++) { if (age >= STAGE_AGE[k]) a = k + 1; if (followers >= STAGE_FOL[k]) f = k + 1; }
  if (ki >= 3) a = Math.min(5, a + 1);
  return Math.min(a, f);
}

// 前の版の記録（フォロワーのない家）には、活動の長さに見合う数を入れる
function estimateFollowers(age, rnd, isPlayer) {
  let F = isPlayer ? 0 : FOL_K * (20 + rnd() * 480);
  for (let m = 0; m < age; m++) F = F * 1.16 + 1000 * FOL_K;
  return Math.round(F * (0.7 + rnd() * 0.6));
}
function ensureFollowers(state, rnd) {
  rnd = rnd || Math.random;
  if (!state || !Array.isArray(state.houses)) return state;
  const all = state.houses.concat(state.fallen || []);
  // v17 までの保存は登録者が 1/100 の規模。いちどだけ 100 倍にそろえる
  if (state.folK !== FOL_K) {
    for (const h of all) {
      if (typeof h.followers === 'number' && isFinite(h.followers)) h.followers = Math.round(h.followers * FOL_K);
      if (typeof h.maxFollowers === 'number' && isFinite(h.maxFollowers)) h.maxFollowers = Math.round(h.maxFollowers * FOL_K);
      for (const m of h.history || []) if (m && typeof m.fol === 'number') m.fol = Math.round(m.fol * FOL_K);
    }
    state.folK = FOL_K;
  }
  for (const h of all) {
    if (typeof h.followers !== 'number' || !isFinite(h.followers)) {
      const age = Math.max(0, (h.fallenGen || state.gen) - (h.founded || state.gen));
      h.followers = estimateFollowers(age, rnd, h.isPlayer);
    }
    if (typeof h.maxFollowers !== 'number' || h.maxFollowers < h.followers) h.maxFollowers = h.followers;
  }
  // 期生のない前の版の記録：デビューした月の順に 1期生, 2期生…
  if (all.some(h => typeof h.ki !== 'number')) {
    const months = [...new Set(all.map(h => h.founded || 1))].sort((a, b) => a - b);
    for (const h of all) if (typeof h.ki !== 'number') h.ki = months.indexOf(h.founded || 1) + 1;
  }
  state.lastKi = Math.max(state.lastKi || 1, ...all.map(h => h.ki || 1));
  ensureLooks(state);
  return state;
}

// 架空の配信者の名前（表示名のもと, ハンドルのもと）
const INFLUENCER_NAMES = [
  ['ひなた', 'hinata'], ['ルカ', 'luca'], ['みお', 'mio'], ['カイト', 'kaito'], ['ゆず', 'yuzu'], ['ノア', 'noa'],
  ['さくや', 'sakuya'], ['レン', 'ren'], ['はる', 'haru'], ['つむぎ', 'tsumugi'], ['しおん', 'shion'], ['ましろ', 'mashiro'],
  ['あおい', 'aoi'], ['こはく', 'kohaku'], ['リリア', 'lilia'], ['そら', 'sora'], ['もも', 'momo'], ['れい', 'rei'],
  ['ミナト', 'minato'], ['ゆうま', 'yuma'], ['あんず', 'anzu'], ['りく', 'riku'], ['なぎ', 'nagi'], ['ひびき', 'hibiki'],
  ['ちとせ', 'chitose'], ['イオ', 'io'], ['かなで', 'kanade'], ['ゆき', 'yuki'], ['あさひ', 'asahi'], ['みかん', 'mikan'],
  ['ジン', 'jin'], ['くるみ', 'kurumi'], ['ひかる', 'hikaru'], ['セナ', 'sena'], ['らん', 'ran'], ['こころ', 'kokoro'],
  ['ハク', 'haku'], ['すず', 'suzu'], ['ユウ', 'yu'], ['ののか', 'nonoka'], ['エマ', 'ema'], ['ろっか', 'rokka'],
  ['あまね', 'amane'], ['きらら', 'kirara'], ['タク', 'taku'], ['ちひろ', 'chihiro'], ['ミント', 'mint'], ['シュウ', 'shu'],
  ['いぶき', 'ibuki'], ['まひる', 'mahiru'], ['リオ', 'rio'], ['こたろう', 'kotaro'], ['ねむ', 'nemu'], ['あかね', 'akane'],
  ['ソウマ', 'soma'], ['うた', 'uta'], ['ゆいな', 'yuina'], ['ケイ', 'kei'], ['ほのか', 'honoka'], ['ライ', 'rai'],
];
const TEMPERS = [
  { key: 'cautious', label: '慎重派', persona: { passBias: 1.2 } },
  { key: 'bold', label: '強気', persona: { passBias: -0.9 } },
  { key: 'whim', label: '気分屋', persona: { noise: 1.6 } },
  { key: 'shrewd', label: '策士', persona: { noise: -0.4, passBias: 0.3 } },
];

// ---------- アイコン（ドット絵）の組み合わせ：数だけ持ち、絵は画面側で描く ----------
const AVA_N = { st: 9, hc: 12, sk: 5, ey: 8, ac: 11, of: 5, oc: 10, th: 8 };

// 箱のタレント：立ち絵（画面側の LOOKS・21-looks-data.js と同じ並び）と名前・性別は1対1で固定。
// k 素材の名前 / g 性別のタグ（f 女性・m 男性。絵の見た目から付けた）/ name 表示名 / roma ハンドルのもと
// 保存データは番号（ava.lk）で持つので、足すときは末尾に
const TALENTS = [
  { k: '01-arcade-hoodie',    g: 'f', name: '虹野ぽっぷ',   roma: 'poppu' },
  { k: '02-arcade-punk',      g: 'f', name: '朱音リズ',     roma: 'rizu' },
  { k: '03-arcade-neon',      g: 'f', name: '電光ネオ',     roma: 'neo', off: true },
  { k: '04-clerk-curly',      g: 'm', name: '夜凪クロ',     roma: 'kuro', off: true },
  { k: '05-clerk-glasses',    g: 'f', name: '夜更ねむ',     roma: 'nemu', off: true },
  { k: '06-moth-dark',        g: 'm', name: '月白モス',     roma: 'mosu', off: true },
  { k: '07-moth-coat',        g: 'm', name: '羽織ノクト',   roma: 'nokuto', off: true },
  { k: '08-weather-cloud',    g: 'f', name: '雲居そら',     roma: 'sora' },
  { k: '09-vending-red',      g: 'm', name: '錆崎コイン',   roma: 'koin', off: true },
  { k: '10-witch-green',      g: 'f', name: '古森しおり',   roma: 'shiori', off: true },
  { k: '11-hero-orange',      g: 'm', name: '陽向タイガ',   roma: 'taiga', off: true },
  { k: '12-slime-yellow',     g: 'm', name: '蜜原ミクス',   roma: 'mikusu', off: true },
  { k: '13-slime-kid',        g: 'm', name: '蜜丸とろ',     roma: 'toro', off: true },
  { k: '14-fox-mechanic',     g: 'f', name: '稲荷スパナ',   roma: 'supana', off: true },
  { k: '15-jellyfish',        g: 'f', name: '海月みなも',   roma: 'minamo', yomi: 'うみつき みなも' },   // 読みは「くらげ」ではなく「うみつき」（本人が決定）
  { k: '16-moth-red',         g: 'f', name: '紅羽まゆ',     roma: 'mayu', off: true },
  { k: '17-weather-raincoat', g: 'f', name: '傘音しずく',   roma: 'shizuku', off: true },
];
const LOOK_N = TALENTS.length;
// いまゲームに出すタレント。off: true は没データ（作り直し待ち）：立ち絵と名前は残してあるが、新しく箱には出さず、タイトル画面でも選べない。
// 古い保存の中にすでにいる人は、そのまま残る（保存を壊さない）
const ON_LOOKS = TALENTS.map((t, i) => (t.off ? -1 : i)).filter(i => i >= 0);
const validLook = lk => typeof lk === 'number' && lk >= 0 && lk < LOOK_N;
// いまいるメンバーとかぶらない立ち絵（乱数は使わない：名前と ID から決める）。見た目のない前の版の保存用
function pickLook(state, h) {
  const used = new Set(state.houses.filter(x => x !== h && x.ava && validLook(x.ava.lk)).map(x => x.ava.lk));
  const free = ON_LOOKS.filter(i => !used.has(i));
  const pool = free.length ? free : ON_LOOKS.slice();
  let k = 7;
  for (const ch of String(h.name || '') + '/' + String(h.id || '')) k = (k * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[k % pool.length];
}
// 新しくデビューするタレントを選ぶ：いま箱にいない人から、まだ出ていない人を先に。
// 全員出たあとは、卒業した人の名を継ぐ「二代目」
function debutTalent(state, rnd) {
  const active = new Set(state.houses.filter(x => x.ava && validLook(x.ava.lk)).map(x => x.ava.lk));
  let pool = ON_LOOKS.filter(i => !active.has(i));
  if (!pool.length) pool = ON_LOOKS.slice();
  const fresh = pool.filter(i => !state.usedNames.includes(TALENTS[i].name));
  const lk = (fresh.length ? fresh : pool)[Math.floor(rnd() * (fresh.length ? fresh : pool).length)];
  const T = TALENTS[lk];
  const k = state.usedNames.filter(n => n === T.name || n.startsWith(T.name + '（')).length + 1;
  const name = k > 1 ? `${T.name}（${kanjiNum(k)}代目）` : T.name;
  state.usedNames.push(name);
  return { lk, name, base: T.name, roma: T.roma + (k > 1 ? k : '') };
}
// 立ち絵のないメンバー（前の版の保存）に割り当て、ほかのメンバーの名前を立ち絵のタレント名にそろえる
function ensureLooks(state) {
  if (!state || !Array.isArray(state.houses)) return state;
  const all = state.houses.concat(state.fallen || []);
  for (const h of all) {
    if (!h.ava) continue;
    if (!validLook(h.ava.lk)) h.ava.lk = pickLook(state, h);
  }
  if (!state.talentNames) {
    if (!Array.isArray(state.usedNames)) state.usedNames = [];
    for (const h of all) {
      if (!h.ava || h.isPlayer) continue;
      const T = TALENTS[h.ava.lk];
      const tail = h.roma && typeof h.handle === 'string' && h.handle.startsWith('@' + h.roma) ? h.handle.slice(h.roma.length + 1) : '';
      h.name = h.base = T.name; h.roma = T.roma; h.handle = '@' + T.roma + tail;
      if (!state.usedNames.includes(T.name)) state.usedNames.push(T.name);
    }
    state.talentNames = true;
  }
  return state;
}

const pickR = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];
const randInt = (range, rnd) => range[0] + Math.floor(rnd() * (range[1] - range[0] + 1));

function makeAvatar(rnd, takenThemes) {
  const a = {};
  for (const k of Object.keys(AVA_N)) a[k] = Math.floor(rnd() * AVA_N[k]);
  if (rnd() < 0.3) a.ac = 0;                       // 小物なしも多め
  if (takenThemes && takenThemes.size < AVA_N.th) {
    const free = [];
    for (let i = 0; i < AVA_N.th; i++) if (!takenThemes.has(i)) free.push(i);
    a.th = pickR(free, rnd);
  }
  return a;
}

const KANJI_DIGITS = '〇一二三四五六七八九';
function kanjiNum(n) {
  if (n < 10) return KANJI_DIGITS[n];
  if (n < 100) return (n >= 20 ? KANJI_DIGITS[Math.floor(n / 10)] : '') + '十' + (n % 10 ? KANJI_DIGITS[n % 10] : '');
  return String(n);
}
function roman(n) {
  const m = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  for (const [v, r] of m) while (n >= v) { s += r; n -= v; }
  return s;
}

// 表示名とハンドル（@）
function styleName(base, roma, rnd) {
  const r = rnd();
  const cap = roma.charAt(0).toUpperCase() + roma.slice(1);
  if (r < 0.46) return base;
  if (r < 0.64) return base + 'ch.';
  if (r < 0.78) return roma.toUpperCase();
  if (r < 0.88) return base + 'TV';
  return cap + ' Ch.';
}
function makeHandle(roma, rnd) {
  const tails = ['', '_ch', '_tv', '_live', 'chan', '_official', '_oo', '_' + randInt([10, 99], rnd), randInt([1, 9], rnd) + '' + randInt([0, 9], rnd)];
  return '@' + (roma || 'user') + pickR(tails, rnd);
}
function freshName(state, rnd) {
  const used = new Set(state.usedNames);
  const free = INFLUENCER_NAMES.filter(n => !used.has(n[0]));
  let base, roma;
  if (free.length) [base, roma] = pickR(free, rnd);
  else {
    // 名前が尽きたら、引退した配信者の名を継ぐ「二代目」
    const [b0, r0] = pickR(INFLUENCER_NAMES, rnd);
    const k = state.usedNames.filter(n => n.startsWith(b0)).length + 1;
    base = b0 + (k > 1 ? kanjiNum(k) + '代目' : '');
    roma = r0 + (k > 1 ? k : '');
  }
  state.usedNames.push(base);
  return { base, roma };
}

function makeHouse(state, rnd, o) {
  let name, roma, base;
  let lk = o.ava && validLook(o.ava.lk) ? o.ava.lk : null;
  if (o.name) { name = o.name; base = o.name; roma = o.roma || ''; }
  else { const f = debutTalent(state, rnd); lk = f.lk; base = f.base; roma = f.roma; name = f.name; }   // 名前と立ち絵はセット
  const taken = new Set(state.houses.map(h => h.ava && h.ava.th));
  const h = {
    id: 'h' + (state.nextId++),
    name, base, roma,
    handle: o.handle || makeHandle(roma, rnd),
    ava: o.ava || makeAvatar(rnd, taken),
    isPlayer: !!o.isPlayer,
    power: o.power,
    maxPower: o.power,
    followers: 0,
    maxFollowers: 0,
    ki: o.ki || 1,
    founded: o.gen,
    poorStreak: 0,
    lastTitle: null,
    history: [],
    temper: o.isPlayer ? null : pickR(TEMPERS, rnd).key,
  };
  if (o.name && !state.usedNames.includes(o.name)) state.usedNames.push(o.name);
  h.ava = Object.assign({}, h.ava, { lk: lk != null ? lk : pickLook(state, h) });
  h.followers = h.maxFollowers = o.followers != null ? o.followers : startFollowers(rnd, o.isPlayer ? 'player' : o.gen > 1 ? 'entrant' : 'start');
  return h;
}

// 遊び方の型（モード）。保存データに mode がなければ endless（前の版はすべて無期限）
//   画面では：最初はかならず year（1年契約）。12ヶ月を終えたときの契約更新の書類で「更新する」を選ぶと endless（無期限契約）に切り替わる
//   year    1年チャレンジ：12ヶ月で終わり。成績は登録者数（途中で卒業しても、そのときの登録者が成績）
//   endless エンドレス：勢いが尽きるまで。成績は続いた月数。覇権を GOAL_WINS 回取ると、月末に本人から卒業を申し出られる（画面では「卒業を申し出る」。内部の名前は retire）
const MODES = {
  year: { name: '1年契約', en: 'ONE YEAR', months: 12, desc: '12ヶ月でおしまい。1年後の登録者数がスコア' },
  endless: { name: '無期限契約', en: 'ENDLESS', months: 0, desc: '卒業するまで続く。何ヶ月続くかがスコア' },
};
const GOAL_WINS = 5;
const modeOf = state => (state && MODES[state.mode] ? state.mode : 'endless');
const winCount = h => (h && h.history ? h.history.filter(x => x.title === '大富豪').length : 0);
// 1年チャレンジの残り（今月を含む）。エンドレスは 0
function monthsLeft(state) { const M = MODES[modeOf(state)]; return M.months ? Math.max(0, M.months - state.gen + 1) : 0; }

function createDynasty(o) {
  const rnd = o.rnd || Math.random;
  const state = {
    version: 2,
    mode: MODES[o.mode] ? o.mode : 'endless',
    gen: 1,
    era: { key: 'dawn', left: ERA_DEFS.dawn.dur[0], num: 1 },
    houses: [],
    fallen: [],
    lastOrder: null,
    nextId: 0,
    usedNames: [],
    talentNames: true,
    folK: FOL_K,
    playerId: null,
    lastKi: 1,
    eraLog: [{ key: 'dawn', from: 1 }],
    reports: [],
  };
  const player = makeHouse(state, rnd, { name: o.houseName, roma: o.roma, handle: o.handle, ava: o.ava, isPlayer: true, power: START_POWER, gen: 1 });
  state.playerId = player.id;
  state.houses.push(player);
  for (let i = 0; i < 3; i++) state.houses.push(makeHouse(state, rnd, { power: START_POWER, gen: 1 }));
  return state;
}

function houseById(state, id) {
  return state.houses.find(h => h.id === id) || state.fallen.find(h => h.id === id) || null;
}
function playerHouse(state) { return houseById(state, state.playerId); }

// 今月の席順（あなたが席0）。順位（交換の組）を席番号で返す
function seatingFor(state) {
  const p = state.houses.find(h => h.isPlayer);
  const others = state.houses.filter(h => !h.isPlayer);
  const seats = [p, ...others];
  let prev = null;
  if (state.lastOrder) {
    const order = state.lastOrder.filter(id => seats.some(h => h.id === id));
    if (order.length === seats.length) prev = order.map(id => seats.findIndex(h => h.id === id));
  }
  return { seats, prevRanking: prev };
}

function rulesForEra(state, base) {
  const E = ERA_DEFS[state.era.key];
  const r = Object.assign({}, base);
  if (E.seqRevolution) { r.revolution = true; r.seqRevolution = true; }
  return r;
}

function basePowerDelta(title, streak, E) {
  let d;
  if (title === '大富豪') d = 4 + (E.richBonus || 0);
  else if (title === '富豪') d = 2 + (E.richBonus ? 1 : 0);
  else if (title === '平民') d = 0;
  else if (title === '貧民') d = -1 - (E.poorPenalty || 0);
  else d = -(3 + 2 * streak) - (E.poorPenalty || 0);
  if (E.mild) d = d < 0 ? -Math.ceil(-d / 2) : d > 0 ? Math.max(1, Math.round(d * 0.67)) : 0;
  return d;
}

// 今月の順位ごとの、月末の勢いの見込み（rev はこの月にもう起こした革命の回数）。
// deadPos：この順位（0から）より下はすべて卒業（勢いが0以下）。-1 なら、どの順位でも卒業しない
function powerOutlook(h, state, n, rev) {
  const E = ERA_DEFS[state.era.key];
  const upkeep = E.mild ? 0 : (E.upkeep != null ? E.upkeep : UPKEEP);
  const bonus = E.revBonus && rev ? Math.min(4, E.revBonus * rev) : 0;
  const rows = titlesFor(n).map((title, pos) => ({ pos, title, after: Math.min(MAX_POWER, h.power + basePowerDelta(title, h.poorStreak, E) + bonus - upkeep - (E.drain || 0)) }));
  const dead = rows.find(r => r.after <= 0);
  return { rows, deadPos: dead ? dead.pos : -1, deadTitle: dead ? dead.title : null };
}

// 次に大貧民になったときの減り幅（警告表示用）
function nextPoorLoss(h, state) {
  const E = ERA_DEFS[state.era.key];
  return -basePowerDelta('大貧民', h.poorStreak, E) + (E.mild ? 0 : (E.upkeep != null ? E.upkeep : UPKEEP)) + (E.drain || 0);
}

function pickNextEra(cur, rnd) {
  const keys = Object.keys(ERA_DEFS).filter(k => k !== cur && ERA_DEFS[k].weight > 0);
  const total = keys.reduce((a, k) => a + ERA_DEFS[k].weight, 0);
  let x = rnd() * total;
  for (const k of keys) { x -= ERA_DEFS[k].weight; if (x < 0) return k; }
  return keys[0];
}

function extinguish(state, h, cause) {
  state.houses = state.houses.filter(x => x !== h);
  h.fallenGen = state.gen;
  h.cause = cause;
  state.fallen.push(h);
}

// 1ヶ月を締めくくる。result = { ranking: [houseId...], revBy: {houseId: n}, fol: {houseId: 今月の投稿で増えたフォロワー} }
function resolveGeneration(state, result, rnd) {
  rnd = rnd || Math.random;
  const E = ERA_DEFS[state.era.key];
  const n = result.ranking.length;
  const titles = titlesFor(n);
  const report = { gen: state.gen, era: state.era.key, rows: [], events: [], playerDead: false };

  result.ranking.forEach((hid, pos) => {
    const h = houseById(state, hid);
    const title = titles[pos];
    const before = h.power;
    let delta = basePowerDelta(title, h.poorStreak, E);
    let rev = 0;
    if (E.revBonus && result.revBy && result.revBy[hid]) { rev = Math.min(4, E.revBonus * result.revBy[hid]); delta += rev; }
    const upkeep = E.mild ? 0 : (E.upkeep != null ? E.upkeep : UPKEEP);
    delta -= upkeep;
    if (E.drain) delta -= E.drain;
    h.poorStreak = title === '大貧民' ? h.poorStreak + 1 : 0;
    h.power = Math.min(MAX_POWER, before + delta);
    h.maxPower = Math.max(h.maxPower, h.power);
    h.lastTitle = title;
    // フォロワー：今月の投稿で増えた分に、順位での増減（割合）をかける
    const folBefore = Math.max(0, Math.round(h.followers || 0));
    const posts = Math.max(0, Math.round((result.fol && result.fol[hid]) || 0));
    const rate = followerRate(title, h.poorStreak, E);
    const adj = Math.round((folBefore + posts) * rate);
    h.followers = Math.max(0, folBefore + posts + adj);
    h.maxFollowers = Math.max(h.maxFollowers || 0, h.followers);
    h.history.push({ gen: state.gen, title, delta, power: h.power, pos, n, fol: h.followers });
    report.rows.push({ id: hid, pos, title, before, after: h.power, delta, rev, upkeep, streak: h.poorStreak, drain: E.drain || 0,
      fol: { before: folBefore, posts, rate, adj, after: h.followers } });
  });

  // 卒業（勢いが尽きた）
  for (const h of [...state.houses]) {
    if (h.power <= 0) {
      extinguish(state, h, '卒業');
      report.events.push({ type: 'extinct', id: h.id, player: h.isPlayer });
    }
  }
  if (!state.houses.some(h => h.isPlayer)) {
    report.playerDead = true;
    state.reports.push(report);
    state.over = true;
    return report;
  }

  // 看板の時代：伸び悩んだメンバーが卒業し、ファンは看板へ
  if (E.annex && state.houses.length > E.target[1]) {
    const strongest = [...state.houses].sort((a, b) => b.power - a.power)[0];
    const weak = state.houses.filter(h => !h.isPlayer && h !== strongest && h.power <= 6).sort((a, b) => a.power - b.power)[0];
    if (weak) {
      const gain = Math.ceil(weak.power / 2);
      strongest.power = Math.min(MAX_POWER, strongest.power + gain);
      strongest.maxPower = Math.max(strongest.maxPower, strongest.power);
      // ファンの一部も大手へ流れる
      const fol = Math.round((weak.followers || 0) * 0.3);
      strongest.followers = (strongest.followers || 0) + fol;
      strongest.maxFollowers = Math.max(strongest.maxFollowers || 0, strongest.followers);
      extinguish(state, weak, '卒業');
      report.events.push({ type: 'annex', id: weak.id, by: strongest.id, gain, fol });
    }
  }

  // 情勢の移り変わり
  state.era.left--;
  if (state.era.left <= 0) {
    const next = pickNextEra(state.era.key, rnd);
    state.era = { key: next, left: randInt(ERA_DEFS[next].dur, rnd), num: state.era.num + 1 };
    state.eraLog.push({ key: next, from: state.gen + 1 });
    report.events.push({ type: 'era', key: next });
  }

  // 新しい期生のデビュー（同じ月にデビューした人は同期）
  const E2 = ERA_DEFS[state.era.key];
  const target = randInt(E2.target, rnd);
  const newIds = [];
  let tries = 0, ki = 0;
  // 箱の人数は、出せるタレントの数まで（同じ人が2人並ばないように）
  while (state.houses.length < Math.min(MAX_HOUSES, ON_LOOKS.length) && tries++ < 6) {
    const need = state.houses.length < MIN_HOUSES;
    const want = E2.entrants && state.houses.length < target && newIds.length < 2;
    if (!need && !want) break;
    if (!ki) ki = state.lastKi = (state.lastKi || 1) + 1;
    const h = makeHouse(state, rnd, { power: randInt(E2.entrants || [7, 8], rnd), gen: state.gen + 1, ki });
    state.houses.push(h);
    newIds.push(h.id);
    report.events.push({ type: 'enter', id: h.id });
  }

  // 次の月の交換順：生き残った順位のまま、新人は真ん中（平民扱い）
  const order = result.ranking.filter(id => state.houses.some(h => h.id === id));
  order.splice(Math.floor(order.length / 2), 0, ...newIds);
  state.lastOrder = order;
  state.reports.push(report);
  if (state.reports.length > 80) state.reports.shift();
  state.gen++;
  return report;
}

// ---------- 相手の強さの自動調整 ----------
// プレイヤーには見せない・選ばせない。これまでの月の順位から 0〜4 の段を決める：
//   0 全員よわい／1 半分よわい・半分ふつう／2 全員ふつう／3 半分ふつう・半分つよい／4 全員つよい
// デビュー月は 0。上位 1/3 に入った月は 1 段上がり、下位 1/3 の月は 1 段下がる。真ん中の月は 2（ふつう）へ 1 段寄る。
// 保存には持たず、毎回 history から数え直す（古い保存もそのまま読める）
const TIER_MAX = 4;
function opponentTier(history) {
  let t = 0;
  for (const m of history || []) {
    if (!m || !m.n || m.n < 2 || typeof m.pos !== 'number') continue;
    const f = m.pos / (m.n - 1);                 // pos は 0 始まり。0 = 1位、1 = 最下位
    if (f <= 0.34) t++;
    else if (f >= 0.66) t--;
    else t += t < 2 ? 1 : t > 2 ? -1 : 0;
    t = Math.max(0, Math.min(TIER_MAX, t));
  }
  return t;
}
// 段と席から、その相手の強さ（easy / normal / hard）
function tierLevel(tier, seat) {
  const odd = seat % 2 === 1;
  return tier <= 0 ? 'easy' : tier === 1 ? (odd ? 'easy' : 'normal') : tier === 2 ? 'normal' : tier === 3 ? (odd ? 'normal' : 'hard') : 'hard';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    ERA_DEFS, START_POWER, MAX_POWER, UPKEEP, MIN_HOUSES, MAX_HOUSES, INFLUENCER_NAMES, TEMPERS, AVA_N,
    MODES, GOAL_WINS, opponentTier, tierLevel, TIER_MAX, modeOf, winCount, monthsLeft, makeAvatar, TALENTS, LOOK_N, ON_LOOKS, pickLook, debutTalent, ensureLooks, makeHandle, styleName, kanjiNum, roman, createDynasty, houseById, playerHouse, seatingFor,
    rulesForEra, basePowerDelta, nextPoorLoss, powerOutlook, resolveGeneration, pickNextEra,
    FOL, FOL_K, FOL_TITLE, startFollowers, postStrength, followerUnit, followerGain, followerRate, estimateFollowers, ensureFollowers,
    AGENCY, STAGE_NAMES, STAGE_AGE, STAGE_FOL, careerStage,
  };
}
