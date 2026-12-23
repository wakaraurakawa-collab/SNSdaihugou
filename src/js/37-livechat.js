// ================================================================
//  配信のコメント欄：タイムラインの右側を、箱の配信のコメントが小さく流れていく
//  読ませる場所ではなく、にぎやかし。投げ銭もここに出る（見た目だけで、勢いや登録者には効かない）
//  投げ銭は必ず何かの動きへの反応：強い手・場を流した・強い手を止められた（応援）・革命・上がり・最下位・陥落
//  コメントも投げ銭も、配信とSNSの話として書く。例外は CHAT_TECH：定石が決まったときだけ、大富豪の話をする人が1〜2人混ざる
//  文面は {n} が呼び名に置き換わる。繰り返しを感じさせないよう、数を多めに持ち、直近に出たものは避ける
// ================================================================
const CHAT_MAX = 18;
// 文面は配信・SNSの世界の言葉だけで書く（札・手札・パス・8切りなど、大富豪の仕組みの言葉は出さない）。
//   弱い札＝ふだんの小さな投稿／強い札＝大きな告知・神回／階段やまとめ出し＝連投／8切り・場を流す＝話題をさらう
//   革命＝おすすめの仕組みが激変／ジョーカー＝放送事故・画面の乱れ／縛り＝同じ系統の投稿が続く／パス＝今回は投稿しない
//   強い手を止められる＝話題を上書きされる／反則上がり＝規約に触れる失言・投稿
const CHAT = {
  idle: [
    'わこつ', 'こんばんは〜', 'こんちゃ', '初見です', '初見です、かわいいですね', 'かわいい', 'たすかる', 'それな', 'えらい', 'ここすき', '待ってた', '声がいい', '今日も来た',
    '作業しながら見てる', '飯テロやめて', '天才か？', 'なるほど', '同時視聴勢です', '音量ちょうどいい', '切り抜き待機', '寝る前に来た', '推せる', 'お風呂から見てる', '今北',
    'ゆっくりでいいよ', '{n}〜！', '{n}かわいい', '{n}きた', '{n}がんばれ', 'あ', 'ねむい', 'いいね', 'すき', 'それはそう', '仕事おわった', '残業中に見てます', '通勤中',
    '晩ごはん何にしよう', 'カレー食べながら見てる', '明日早いのに', 'あと5分だけ見る', 'もう1時間見てる', '課題やらなきゃ', '洗濯物干してから来た', '猫が画面の前にいる', '今日寒いね',
    '雨ふってきた', 'おなかすいた', 'お茶いれてきた', '{n}今日も元気', '{n}の声で目が覚めた', '{n}しか見てない', '{n}の衣装すき', '髪型かわいい', '今日のサムネよかった',
    'タグ決まった？', 'アーカイブ残る？', '次の配信いつ？', '歌枠まだ？', 'コラボ待ってる', '告知たのしみ', 'グッズほしい', 'ボイス買った', 'メンバー入った', '通知オンにした',
    '切り抜きから来ました', '友だちに布教した', '箱推しです', '{n}推しです', '新参です', '古参ぶっていい？', 'デビューから見てる', '最近知った', '名前おぼえて', 'ここが実家',
    '実家のような安心感', '助かる命がある', 'これが見たかった', '今日は伸びそう', 'タイムライン追えてない', 'さっきの投稿見た', 'いいね押してきた', '拡散してきた', 'ブクマした', '通知きて飛んできた',
    'トレンド入るかな', 'そろそろ何か来る？', '静かだな', '嵐の前', '心臓に悪い', 'どきどき', 'そわそわ', '箱のみんな強い', 'レベル高い箱', '今月どうなる',
    'ランキング気になる', '登録者ふえてる', '同接すご', '人多いね', 'コメント速い', '流れ速い', '読めない', 'みんな落ち着いて', 'ｗ', 'ふふ', 'へえ', 'ほう', 'お', 'ん？', 'まじか',
    'そうなんだ', 'わかる', 'わかりみ', 'たしかに', 'それ', 'ほんとそれ', 'えらすぎ', '優勝', '国宝', '尊い', 'てぇてぇ', '供給ありがとう', '生きててよかった', '明日もがんばれる',
    '水のんで', '姿勢なおして', '休憩もしてね', '無理しないで', '長時間おつかれ', 'マイクいい音', '画質きれい', 'BGMすき', '背景かわいい', 'そのポーズすき', 'いまの顔すき',
    '同期の配信も見てる', '二窓してます', '箱の空気すき', '新衣装まだ？', '3Dまだ？', '誕生日配信たのしみ', '記念配信いつ', '切り抜き師さん仕事して', 'ファンアート描いた', 'タグ見て',
  ],
  weak: ['かるい投稿', '日常ポスト助かる', 'ゆるい', '{n}いいぞ', 'こういうのでいい', 'こういうのがいい', '生存報告えらい', 'ひとことだけ', 'さりげない', 'ふつうの投稿も好き', '平和', 'ほっこり', 'まずは軽く', '様子見かな', '小出しにしてる', 'あとで大きいの来そう', '何か隠してるでしょ', '{n}マイペース', 'こつこつ更新', '丁寧', 'じわじわ伸びるやつ', 'いいね押した', '既読', '見たよ〜', 'ゆる募かな'],
  strong: ['強い！', 'つよつよ', 'ここで出すか', '{n}きたあああ', 'これは伸びる', '神回の予感', 'うおおお', 'えぐい', '{n}つよすぎ', 'それ今出せるんだ', '大型告知きた', '本気だ', 'これは誰も勝てん', '圧がすごい', '話題をとりにきた', '容赦ない', 'ここで！？', '温めてたのか', '隠してたんかい', '{n}こわ', '{n}かっこいい', 'しびれる', '鳥肌', '勝負に出た', '強気', 'いけえええ', '伸びろ！', 'バズるか？', 'これはバズる', '震えた', 'やば', 'つっよ', 'タイミングうますぎ', '狙ってたな', '{n}の時間だ', '拡散した', '通知で飛んできた', 'サムネが強い', 'タイトルが強い'],
  multi: ['連投きた！', '怒涛の更新', '供給が多い', 'たたみかける', '{n}止まらん', '一気に出した', '物量で殴る', 'シリーズものだ', 'きれいな流れ', '気持ちいい', '追いつけない', 'ストックあったのか', '{n}筆が速い', 'ペース上がった', '続きものうれしい', '企画がつながってる', 'これ返せる人いる？', 'タイムライン{n}一色'],
  eight: ['バズった！！', '話題をさらった', 'もってった', 'トレンド入り', '{n}の話題になった', '流れ変わった', '一気に来た', 'かっさらった', '全部もってく', 'タイムライン{n}だらけ', '話題リセット', '持ってるねえ', 'うまい', 'ここで出すのうまい', '空気を変えた', '{n}のターン', '主導権とった', 'そのまま行け', 'ずるい', 'きもちいい〜', '拡散止まらん', '通知が鳴りやまない'],
  rev: ['おすすめ変わった！？', 'アルゴリズム変わった', 'うそでしょ', '世界が逆に', 'ひっくり返った', 'おすすめ欄こわれた', 'えええええ', '流行りが逆転した', '時代が変わった', 'いままでのやり方が通じない', '地味な投稿が伸びてる', '大型告知が埋もれる', 'ゆるい投稿が最強に', '数字の出方がおかしい', '{n}やりやがった', '{n}天才', '{n}鬼', '神回確定', '切り抜き確定', '歴史が動いた', 'これが見たかった！', '計画が全部くるった', '笑うしかない', 'だれが得するの', '地獄', '祭りだ', 'お通夜の人いる', '泣いてる人いる', '画面まっくら', 'こわいこわい', 'タイムラインがカオス'],
  joker: ['バグってる', '放送事故？', '画面こわれた', 'なにいまの', 'ノイズ乗った', 'こわいこわい', '映っちゃいけないもの映った？', '出た', 'いまの演出？', '回線だいじょうぶ？', '配信ソフト落ちた？', '{n}なにしたの', '一瞬ぜんぶ止まった', 'だれも触れない', '見なかったことに', 'アーカイブで確認する', 'いまの演出すき', '音が割れた', '画面がざらざら'],
  lock: ['この流れ続くやつ', '同じ系統で来た', '乗っかった', '便乗だ', 'ジャンルかぶせてきた', 'この話題ばっかり', '流れができた', '{n}も乗った', 'ほかの話できない空気', 'タグが固まった', '同じタグで返せる？', 'だれが抜ける', '沈黙が増えそう'],
  pass: ['今回は静観か', '温存？', 'がんばれ', '{n}どうした', '考え中かな', 'ネタ切れ？', 'ここは我慢', 'どんまい', '黙るのも戦略', 'しかたない', '次いこ', 'タイミングが合わない', 'つらい', '{n}耐えて', '待ちの姿勢', 'いい判断', '無理しなくていい', 'じっと我慢', 'チャンスくる', '見送った', 'ここは引く', '空気読んでるね', 'いま出しても埋もれるやつ', '{n}の顔', 'しょんぼりしてる', 'かわいそうかわいい', '更新まだ？', '{n}静かだね', '下書きに入れたな'],
  clear: ['{n}が話題を独占', 'トレンドとった', 'タイムラインが静かになった', '話題ひと区切り', '{n}のターンつづく', '次は好きに出せる', 'ここから{n}の時間', '主導権', 'だれも返せなかった', 'だれも続けなかった', '伸びた！', '伸びたあああ', '強かった', 'そのまま走れ', '次なに出す？', 'うまく取った', '流れは{n}'],
  first: ['{n}おめでとう！！', '今月1位！！', '覇権だ', 'おつ〜', 'つよすぎ', '{n}しか勝たん', '今月の主役', 'おめ！！', '優勝！', '覇権おめ', '圧勝', '完璧な一ヶ月', '{n}最強', '{n}の月だった', '泣いた', '信じてた', '見ててよかった', '歴史的', '祝杯だ', '今夜は眠れない', 'かっこよすぎ', '投稿の出し方うますぎ', '切り抜き頼む', '全部狙いどおり', 'えらい！！', 'おめでとおおお', 'まだ伸びる', '登録した', '友だちに自慢する', 'トレンド総なめ'],
  done: ['おつかれ', '{n}おつ〜', 'ないす', 'おつでした', '今月もやりきった', 'おつおつ', '{n}えらい', 'ないす配信', '安定', 'いい位置', 'よく粘った', '堅実だった', 'おつかれさま', '休んで', '来月も見る', 'いい一ヶ月だった', '{n}ナイス', 'ほっとした', 'セーフ', '上出来'],
  last: ['どんまい', '次があるよ', '{n}泣かないで', '来月がある', 'ずっと見てるよ', 'だいじょうぶ', '今月は流れが悪かった', '運がなかっただけ', '{n}は悪くない', 'おすすめに乗らなかっただけ', 'ここからだよ', '応援してる', 'やめないで', '卒業しないで', '{n}の配信がすき', '数字じゃない', '最後まで見たよ', 'えらかった', 'おつかれ…', 'つらい', '泣いてる', '来月は伸ばそう'],
  fall: ['陥落…', 'うわあああ', 'そんな…', '覇権が落ちた', '{n}……', '時代が変わる', 'まさかの転落', 'まさか', '先月の覇権が', '厳しい世界', '一気に圏外', '流行りって残酷', '{n}もどってきて', '信じられない', '波乱', '下剋上だ', '歴史が動いた'],
  foul: ['あ…', 'あ', 'あっ', 'あ……', 'え', 'えっ', 'ん？', '……', 'あれ', 'いまの', 'いまの発言', '言っちゃった', 'それ言っていいやつ？', '言っちゃだめなやつでは', 'やっちゃった', 'やったな', 'やらかした', 'ざわ…', 'ざわざわ', 'コメント欄ざわついてる',
    '規約違反では', '規約的にアウトでは', '運営見てる？', '運営さーん', '運営が動くぞ', 'これ怒られるやつ', '切り抜かれるぞ', '炎上の予感', '{n}…', '{n}それは', '{n}だいじょうぶ？', '{n}気づいてない？', '気づいてないのかな', 'まだ未公開の話では', '解禁前じゃない？',
    'それ言っちゃだめなやつ', 'スクショされた', 'もう拡散されてる', 'まとめられるぞ', 'うそでしょ', '見なかったことにしよう', 'なにも見てない', 'アーカイブ消える？', '空気が凍った', 'しーん', '気まずい', 'マネージャー頭かかえてる', '始末書だ', '明日の謝罪配信待ってる', '{n}の顔', '目が泳いでる', '消して消して', '非公開になるやつ'],
  beaten: ['話題もってかれた', '上書きされた', 'もっと強いの来た', 'うそ、かぶせてきた', '{n}の告知が埋もれた', 'あれを超えてくるのか', 'もったいない…', 'つらすぎ', 'タイミング読まれてた', '相手が悪い', '向こうも隠し玉あったのか', '{n}どんまい', '流れが…', 'これは痛い', 'トレンド奪われた'],
};
// 投げ銭のひとこと（何への反応かで変わる）
const TIPS = {
  strong: ['いまの投稿に', 'ナイスすぎたので', 'かっこよかった', '神回代です', 'しびれました', 'その勝負勘に', '震えたので', '{n}の本気に', '大型告知おひねり', 'いけえええ', '伸びろ！の気持ち', 'ここで出すのが{n}', '見たかったやつ', '鳥肌代', '最高の告知', '勝負師に', 'この調子で', '強気がすき', 'タイミング完璧', '拍手のかわり', ''],
  clear: ['話題独占おめ', '話題とったね', 'トレンドとった{n}に', 'きれいにさらった', '主導権おめ', 'だれも返せなかった記念', 'バズったお祝い', 'いまのうまい', '流れは{n}', 'このまま行って', '次の投稿代', 'タイムライン制覇', '気持ちよかった', '見事', 'トレンド入り記念', ''],
  cheer: ['どんまい、応援してる', '次は伸びるよ', 'いまのは相手が悪い', '告知おつかれ', '{n}は悪くない', '元気だして', 'ここからだよ', 'まだ終わってない', '埋もれても好き', 'くやしいね、これで何か食べて', 'なぐさめ代', '次いこ次', '泣かないで', '取り返そう', '信じてる', '顔あげて', 'その勝負はえらい', '出した勇気に', 'あったかいもの飲んで', '逆転みせて', 'ちゃんと見てたよ'],
  rev: ['激変記念', '歴史の目撃者です', '世界を変えた{n}に', '神回ありがとう', '切り抜き代', '笑いすぎた', 'ひっくり返し代', 'おすすめ欄こわした記念', 'タイムラインがカオス（ありがとう）', '伝説の日', '見ててよかった', '震えた', 'やりやがった記念', '流れを変える人がすき', '今日はこれが見られたので'],
  first: ['1位おめでとう', '覇権おめ！', '今月も最高でした', '祝い金です', 'お祝い', '優勝代', '完璧でした', '{n}しか勝たん', '信じてた', '祝杯あげて', 'おいしいもの食べて', '今月の主役に', '泣きました', '覇権記念', '最高の月', 'ずっと応援する', 'ケーキ代', '焼肉いって', '伝説の一ヶ月', 'おめでとおお'],
  done: ['おつかれさま', 'ないす配信', 'ごはん代です', '安定の一ヶ月', '今月もありがとう', 'いい月だった', 'お茶代', 'ゆっくり休んで', '堅実がすき', ''],
  last: ['来月がある', '流れが悪かっただけ', 'ずっと見てるから', 'やめないでね', '元気だして', 'なぐさめ代', 'あったかいもの食べて', '{n}の配信がすき', '数字より{n}', '泣かないで', '最後まで見たよ', 'ここから伸びる', '応援は減らない', '次は伸ばそう', 'えらかった', '卒業しないで代', '好きなもの買って'],
  fall: ['まだ終わってない', '覇権だった{n}を忘れない', '這い上がって', 'どん底からが配信者', '来月の逆襲代', '信じてる', '泣かないで', 'おつかれ、休んで'],
};
// 大富豪の話をする人も、少しだけ混ざる。定石やコンボが決まったときに、気づいた人がぽつりと書く（目立たせない）
const CHAT_TECH = {
  jback3: ['Jバックからの3、うまい', 'イレブンバック3だ', 'Jで逆転させて3で取るやつ', '11バック→3、教科書どおり', 'いまのJバック3は気持ちいい', 'Jバックで弱いの通した'],
  spe3: ['スペ3返し！', 'スペ3持ってたのか', 'ジョーカーにスペ3、決まった', 'スペ3返しきれい', 'スペ3を最後まで握ってたの偉い'],
  counter: ['革命返し！', '革命返しは熱い', '革命を革命で返した', '革命返しって実在するんだ'],
  jokerRev: ['ジョーカー入りの革命か', 'ジョーカー混ぜて革命、贅沢', 'ジョーカー使ってでも革命したかったんだな'],
  seqRev: ['階段革命だ', '階段で革命は渋い', '階段4枚で革命、通だ'],
  rev: ['革命きた', '4枚そろえてたのか', '革命、大富豪の華'],
  gekishiba: ['激シバだ', 'マークも数字も縛られた', '激縛りきつい', '激シバは出せる人いないって'],
  revLow: ['革命からの弱い札処理、定石', '革命して3出すの気持ちいいやつ', '逆転中に小さいの流してる', '革命後の3は最強'],
  eightFinish: ['8切りからの上がり、きれい', '8で流して上がるやつ', '8切り→上がり、うまい', '8切りで親取って上がるの定石'],
  lockClear: ['自分で縛って自分で流した', '縛り勝ち', '縛ってから取るのうまい', '縛りで全員止めた'],
  miyako: ['都落ちだ…', '大富豪からの都落ち', '都落ちルールこわい'],
  twoStop: ['2で止めた', '2切ってでも取りにいった', 'ここで2を使うか'],
};
const Tech = { jback: -1, revBy: -1, lockBy: -1, prevEight: {}, finEight: {} };
function techReset() { Tech.jback = Tech.revBy = Tech.lockBy = -1; Tech.prevEight = {}; Tech.finEight = {}; }
// 気づいた人が1人（ときどき2人）、少し遅れて書く。ふつうのコメントと同じ見た目
function chatTech(kind) {
  if (!spd() || !CHAT_TECH[kind]) return;
  const tok = Chat.tok, n = Math.random() < 0.3 ? 2 : 1;
  for (let i = 0; i < n; i++) setTimeout(() => { if (tok === Chat.tok) chatAdd(`<b>${esc(chatFanName())}</b>${esc(chatPick(CHAT_TECH[kind]))}`); }, 750 + i * 620 + Math.random() * 300);
}
// 出した札から、決まった定石を見つける
function techOnPlay(e) {
  const eff = e.eff || {}, cards = e.play.cards, p = e.p;
  const joker = cards.some(c => c.r === 16);
  const top = Math.max(0, ...cards.filter(c => c.r !== 16).map(c => c.r));
  const wasEight = !!Tech.prevEight[p], wasRev = Tech.revBy === p, wasJ = Tech.jback === p;
  Tech.finEight[p] = wasEight;
  Tech.prevEight[p] = !!eff.eightCut;
  if (wasRev) Tech.revBy = -1;
  if (eff.spade3) return chatTech('spe3');
  if (eff.revolution === false) return chatTech('counter');
  if (eff.revolution === true) { Tech.revBy = p; return chatTech(joker ? 'jokerRev' : e.play.type === 'seq' ? 'seqRev' : 'rev'); }
  if (eff.lock && eff.rankLock) { Tech.lockBy = p; return chatTech('gekishiba'); }
  if (eff.lock) Tech.lockBy = p;
  if (eff.elevenBack) { Tech.jback = p; return; }
  if (wasJ && e.rev && !joker && top && top <= 4) return chatTech('jback3');      // e.rev：いま強さが逆転している
  if (wasRev && e.rev && !joker && top && top <= 5) return chatTech('revLow');
  if (!e.rev && !joker && top === 15 && cards.length === 1 && Math.random() < 0.35) return chatTech('twoStop');
}
function techOnClear(seat) {
  if (seat >= 0 && Tech.lockBy === seat) chatTech('lockClear');
  Tech.jback = Tech.lockBy = -1;
}

// 投げ銭の額：規模の段階（①〜⑤）が上がるほど大きい額が混ざる。大きな出来事は上のほうから選ぶ
const TIP_AMOUNTS = [[], [200, 200, 300, 300, 500], [200, 300, 500, 500, 1000], [300, 500, 1000, 1500, 2000, 3000], [500, 1000, 2000, 3000, 5000], [500, 1000, 2000, 3000, 5000, 8000, 10000]];
const tipTier = a => a >= 10000 ? 5 : a >= 5000 ? 4 : a >= 2000 ? 3 : a >= 1000 ? 2 : 1;

// ---------- 見ている人の名前：組み合わせで数を作る ----------
const CN_A = ['深夜の', '寝起きの', '残業中の', '限界', '早起き', '通りすがりの', '眠れない', '腹ぺこ', '社畜', '在宅', '休日の', '雨の日の', '永遠の', '新米', '古参', '隠れ', '全力', 'ゆるふわ', 'へとへと', 'しがない', '冬眠中の', '給料日前の', '二度寝の', '徹夜明けの', '湯上がりの', '積みゲーの', '夜更かし', '半額の', '迷子の', '週末の', '定時の', '放課後の', '無課金', '微課金', '猫背の', '方向音痴の', '花粉症の', '三日坊主の', '筋肉痛の', '万年', '自称', '元', 'ただの', '野生の'];
const CN_B = ['たぬき', 'ペンギン', 'うさぎ', 'ねこ', 'カラス', 'ハムスター', 'くらげ', 'もやし', 'おにぎり', 'からあげ', 'たまご', 'プリン', '会社員', '学生', 'リスナー', 'オタク', 'ゲーマー', '絵描き', '店員', '大学生', '係長', '猫飼い', '犬派', '豆腐', '納豆', 'ラーメン', 'カレー', 'こたつ', '布団', 'メガネ', '社会人', '浪人生', '農家', '運転手', '電柱', 'かに', 'えび', 'たこ', 'いか', 'さば', 'あひる', 'すずめ', 'ふくろう', 'かめ', 'やぎ', 'しろくま', 'あざらし', 'カピバラ', 'アルパカ', '食パン', 'クロワッサン', 'もなか', 'ようかん', 'せんべい', '味噌汁', '餃子', 'シュウマイ', '春巻き', '司書', '新人', '部長', '幽霊部員', '帰宅部', '旅人', '村人', '勇者見習い', '魔法使い見習い'];
const CN_C = ['', '', '', '', '', '@箱推し', '@ROM専', '2号', '3号', '（仮）', 'P', 'さん', '丸', '太郎', 'ch', '_v', '★', '♪', '。', '改', 'Z', 'だよ', 'です', '@低浮上', '@単推し', '@初見'];
const CN_KANA = ['あんこ', 'もち', 'ゆず', 'みけ', 'しばいぬ', 'ぽんず', 'わさび', 'きなこ', 'おもち', 'だいふく', 'まめ', 'こむぎ', 'ちくわ', 'はんぺん', 'つくね', 'なると', 'おかか', 'しらす', 'ごま', 'あずき', 'くるみ', 'すだち', 'みかん', 'りんご', 'いくら', 'たらこ', 'めんたい', 'とろろ', 'なめこ', 'えのき', 'ぽてと', 'ころっけ', 'めろん', 'ぶどう', 'らむね', 'さいだー', 'ここあ', 'みるく', 'ちょこ', 'まかろん', 'たると', 'ぷりん', 'すあま', 'おはぎ', 'みたらし', 'きんつば', 'どらやき', 'かすてら', 'ういろう', 'ずんだ', 'のり', 'こんぶ', 'わかめ', 'ひじき', 'かつお', 'むぎちゃ', 'ほうじちゃ', 'こぶちゃ', 'あまざけ', 'しおから'];
const CN_ROMA = ['mint', 'yuki', 'k_ta', 'neko', 'aoi', 'sora', 'ume', 'mochi', 'taro', 'kuma', 'rin', 'haru', 'nagi', 'tofu', 'ebi', 'ika', 'pon', 'maru', 'shiro', 'kuro', 'momo', 'riku', 'saba', 'nori', 'miso', 'yuzu', 'hina', 'ten', 'roku', 'nana', 'kai', 'ryo', 'mei', 'sui', 'rei', 'kou', 'jun', 'aki', 'natsu', 'fuyu', 'tsuki', 'hoshi', 'umi', 'yama', 'kaze', 'ame', 'niji', 'kumo', 'hana', 'tori'];
function makeViewerName(rnd) {
  const p = a => a[Math.floor(rnd() * a.length)];
  const x = rnd();
  if (x < 0.36) return p(CN_A) + p(CN_B) + p(CN_C);
  if (x < 0.58) { const y = rnd(); return p(CN_KANA) + (y < 0.3 ? String(1 + Math.floor(rnd() * 99)) : y < 0.5 ? p(['丸', 'さん', 'ち', 'っち', 'たろ', 'すけ', 'ぴ', '。']) : ''); }
  if (x < 0.8) { const y = rnd(); return p(CN_ROMA) + (y < 0.45 ? '_' + String(Math.floor(rnd() * 1000)).padStart(rnd() < 0.5 ? 2 : 4, '0') : y < 0.7 ? '_' + p(CN_ROMA) : y < 0.85 ? String(Math.floor(rnd() * 100)) : ''); }
  if (x < 0.9) return p(CN_B) + p(['', 'さん', '太郎', '丸', 'P', '。']);
  return p(FANS).base;
}
// 今日の視聴者：数百人。常連（前のほう）はよく書き込み、残りはたまに
let Viewers = null;
function buildViewers() {
  const rnd = mulberry32((Math.random() * 2147483647) >>> 0), seen = new Set(), list = [];
  for (let g = 0; list.length < 420 && g < 4000; g++) { const n = makeViewerName(rnd); if (!seen.has(n)) { seen.add(n); list.push(n); } }
  return list;
}
function chatFanName() {
  if (!Viewers) Viewers = buildViewers();
  return Math.random() < 0.3 ? Viewers[Math.floor(Math.random() * 40)] : Viewers[Math.floor(Math.random() * Viewers.length)];
}

const Chat = { tok: 0, timer: 0, recent: [], strong: null };
// 直近に出た文面は避けて選ぶ
function chatPick(a) {
  let t = a[Math.floor(Math.random() * a.length)];
  for (let k = 0; k < 6 && Chat.recent.includes(t); k++) t = a[Math.floor(Math.random() * a.length)];
  Chat.recent.push(t);
  if (Chat.recent.length > 70) Chat.recent.shift();
  return t;
}
// 笑い・拍手・語尾のゆらぎ（同じ文でも見た目が変わる）
function chatSpice(t) {
  const r = Math.random();
  if (r < 0.07) return t + 'w'.repeat(1 + Math.floor(Math.random() * 5));
  if (r < 0.12) return t + '！'.repeat(1 + Math.floor(Math.random() * 3));
  if (r < 0.16) return t + '〜';
  if (r < 0.19) return t + '…';
  if (r < 0.22) return t + '草';
  return t;
}
function chatNoise() {
  const r = Math.random();
  if (r < 0.35) return 'w'.repeat(2 + Math.floor(Math.random() * 8));
  if (r < 0.6) return '8'.repeat(3 + Math.floor(Math.random() * 10));
  if (r < 0.75) return '草';
  if (r < 0.85) return 'ｗｗｗ';
  return chatPick(['！？', '！！！', 'おおお', 'ああああ', 'うおおおお', 'えっ', 'は？', 'ひえ', 'わあ']);
}
// ファンが呼ぶ名前：姓（頭の漢字）と「（二代目）」を落とす。ときどき「ちゃん」「さん」などが付く
function chatNick(h) {
  const base = String(h.name || '').replace(/（.*?）$/, '');
  const m = base.replace(/^[一-鿿々]+/, '');
  return m.length >= 2 ? m : base;
}
function chatCall(h) {
  const n = chatNick(h), r = Math.random();
  return r < 0.6 ? n : r < 0.75 ? n + 'ちゃん' : r < 0.85 ? n + 'さん' : r < 0.93 ? n + 'くん' : n + '氏';
}
function chatAdd(html, cls) {
  const box = $('liveChat');
  if (!box) return;
  const el = document.createElement('div');
  el.className = 'lc-row' + (cls ? ' ' + cls : '');
  // コメントの最初の名前（<b>…</b>）の前に、その人のアイコンを置く（運営のお知らせの行は除く）
  if (cls !== 'sys' && cls !== 'mem' && typeof fanPicURL === 'function') html = html.replace(/<b>([^<]*)<\/b>/, (m, nm) => {
    const u = fanPicURL(nm.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'));
    return u ? `<img class="lc-ava" src="${u}" alt="">${m}` : m;
  });
  el.innerHTML = html;
  box.append(el);
  while (box.children.length > CHAT_MAX) box.firstChild.remove();
}
// 箱のメンバー本人がコメント欄に書き込む（掛け合い）。人の投稿に被せたときのひとこと（24-ride.js）
// 投稿そのものは告知だけにして散らかさず、掛け合いは「まじめに読まなくていい」コメント欄に流す
function chatMember(h, text) {
  if (!h || !text) return;
  chatAdd(`${avaImg(h, 'normal', 'lc-ava')}<b>${esc(chatNick(h))}</b>${esc(text)}`, 'mem');
}
function chatLine(kind, h) {
  const noisy = kind !== 'idle' && kind !== 'weak' && kind !== 'pass' && !/^foul/.test(kind) && Math.random() < 0.18;
  const t = noisy ? chatNoise() : kind === 'foul' ? chatPick(CHAT.foul).replace(/\{n\}/g, h ? chatCall(h) : '') : chatSpice(chatPick(CHAT[kind] || CHAT.idle).replace(/\{n\}/g, h ? chatCall(h) : ''));
  if (t) chatAdd(`<b>${esc(chatFanName())}</b>${esc(t)}`);
}
function chatTip(kind, h, big) {
  const stage = clamp(careerStage(Math.max(1, dyn.gen - (h.founded || 1) + 1), curFollowers(h), h.ki) || 1, 1, 5);
  const list = TIP_AMOUNTS[stage];
  const half = Math.floor(list.length / 2);       // 大きめ＝金額の並びの上半分から（端を越えないように）
  const amt = big ? list[Math.min(list.length - 1, half + Math.floor(Math.random() * (list.length - half)))] : list[Math.floor(Math.random() * list.length)];
  const msg = chatPick(TIPS[kind] || TIPS.done).replace(/\{n\}/g, chatCall(h));
  const fan = chatFanName();
  statsTip(h, fan, amt, msg);
  chatAdd(`<span class="lc-th"><b>${esc(fan)}</b><i>¥${amt.toLocaleString('en-US')}</i><small>→ ${esc(chatNick(h))}</small></span>${msg ? `<span class="lc-tm">${esc(msg)}</span>` : ''}`, 'tip t' + tipTier(amt));
}
// いくつかのコメントを少しずつずらして流す。tips は [種類, 確率, 大きめか] の並び
function chatBurst(kind, h, n, tips = []) {
  if (!spd()) return;
  const tok = Chat.tok;
  for (let i = 0; i < n; i++) setTimeout(() => { if (tok === Chat.tok) chatLine(kind, h); }, 120 + i * (140 + Math.random() * 260));
  tips.forEach(([tk, p, big], i) => { if (Math.random() < p) setTimeout(() => { if (tok === Chat.tok) chatTip(tk, h, big); }, 420 + i * (460 + Math.random() * 520)); });
}
// ---------- クリップ（切り抜き）：話題を締めた投稿・切り札の投稿を、視聴者が切り抜いてコメント欄に貼る ----------
// 投稿の画面写真ふうのサムネと、クリップのアドレスがついた特別なコメント。1〜3件
const CLIP_SAY = {
  any: ['クリップしました', 'いまの投稿クリップした', 'クリップ置いときます', '切り抜き班です。クリップしました', 'ここクリップしといた', 'あとで見る用にクリップ', '見逃した人用にクリップ', '保存した。クリップどうぞ', '秒でクリップした', '{n}のいまのやつクリップしました',
    'クリップ班、仕事が早い', 'これは切り抜き確定。クリップ', 'クリップできた。拡散して', '{n}の名場面、クリップしました', 'いまの15秒クリップ', 'クリップ貼っときますね', 'はいクリップ', 'クリップした。タイトルは任せる'],
  cut: ['いまの締め方クリップしました', '話題かっさらった瞬間をクリップ', '締めの一撃、クリップした', '{n}が話題を締めたところクリップ', 'きれいに締めたのでクリップ'],
  ace: ['切り札の瞬間クリップしました', '{n}の切り札、クリップした', 'ここで切り札は切り抜くしかない。クリップ', '切り札投稿クリップ。神回', 'いまの切り札クリップどうぞ'],
};
const CLIP_CH = 'abcdefghjkmnpqrstuvwxyz23456789';
function chatClip(e, h, kind) {
  const title = typeof playTitle === 'function' ? playTitle(e.play, h) : '';
  const say = chatPick(Math.random() < 0.4 ? CLIP_SAY[kind] : CLIP_SAY.any).replace(/\{n\}/g, chatCall(h));
  let id = ''; for (let i = 0; i < 6; i++) id += CLIP_CH[Math.floor(Math.random() * CLIP_CH.length)];
  const sec = 8 + Math.floor(Math.random() * 22);
  chatAdd(`<span class="cl-say"><b>${esc(chatFanName())}</b>${esc(say)}</span>`
    + `<span class="cl-card"><span class="cl-thumb" aria-hidden="true"><img src="${avatarURL(h.ava)}" alt=""><i class="cl-n">${esc(h.name)}</i><i class="cl-t">${esc(title)}</i><i class="cl-d">0:${String(sec).padStart(2, '0')}</i></span>`
    + `<span class="cl-meta"><i class="cl-h">${esc(title)}</i><i class="cl-u">tl.local/clip/${id}</i></span></span>`, 'clip');
}
function chatClips(e, h, kind) {
  if (!spd()) return;
  const tok = Chat.tok, n = h && h.isPlayer ? 1 + Math.floor(Math.random() * 3) : (Math.random() < 0.6 ? 1 : 2);
  for (let i = 0; i < n; i++) setTimeout(() => { if (tok === Chat.tok) chatClip(e, h, kind); }, 700 + i * (650 + Math.random() * 600));
}
// あなたの動きにはよく飛び、ほかのメンバーにはときどき
const tipP = (h, you, other) => h && h.isPlayer ? you : other;
function chatOnPlay(e, h) {
  techOnPlay(e);
  const eff = e.eff || {}, cards = e.play.cards;
  const joker = cards.some(c => c.r === 16);
  const top = Math.max(...cards.map(c => c.r === 16 ? 0 : c.r));
  const strong = joker || (e.rev ? top <= 5 : top >= 13);
  // 強い手を出していた人が、上から止められた：その人へ応援が飛ぶ
  const prev = Chat.strong;
  if (prev && prev !== h && dyn.houses.includes(prev)) chatBurst('beaten', prev, 2, [['cheer', tipP(prev, 0.9, 0.35)], ['cheer', tipP(prev, 0.35, 0.05)]]);
  Chat.strong = strong ? h : null;
  if (eff.revolution !== undefined) return chatBurst('rev', h, 7, [['rev', tipP(h, 1, 0.6), true], ['rev', tipP(h, 0.7, 0.25)], ['rev', tipP(h, 0.4, 0.1)]]);
  if (eff.eightCut || eff.spade3) { chatClips(e, h, 'cut'); return chatBurst('eight', h, 4); }        // 投げ銭は場が流れたときに
  if (joker) { chatClips(e, h, 'ace'); chatBurst('joker', h, 3, [['strong', tipP(h, 0.8, 0.3)]]); }
  else if (eff.lock) chatBurst('lock', h, 2);
  else if (cards.length >= 3) chatBurst('multi', h, 3, [['strong', tipP(h, 0.7, 0.25)]]);
  else if (strong) chatBurst('strong', h, 3, [['strong', tipP(h, 0.8, 0.3)], ['strong', tipP(h, 0.25, 0.04)]]);
  else chatBurst('weak', h, 1 + (Math.random() < 0.5 ? 1 : 0));
}
function chatOnPass(h) { chatBurst('pass', h, Math.random() < 0.6 ? 1 : 2); }
// 場が流れた：流した人へ
function chatOnClear(h) {
  techOnClear(h ? seats.indexOf(h) : -1);
  Chat.strong = null;
  if (!h) return;
  chatBurst('clear', h, 3, [['clear', tipP(h, 0.75, 0.25)], ['clear', tipP(h, 0.2, 0.03)]]);
}
function chatOnFinish(e, h) {
  if (!e.foul && !e.last && Tech.finEight[e.p]) chatTech('eightFinish');
  // 反則上がり：まず「あ…」がそろって流れ、そのあとざわつく。応援の投げ銭は少し遅れて
  if (e.foul) return foulChat(h);      // 大騒ぎ（55-foul.js）
  if (e.foul || e.last) chatBurst('last', h, 4, [['last', tipP(h, 0.95, 0.5)], ['last', tipP(h, 0.6, 0.15)]]);
  else if (e.pos === 1) chatBurst('first', h, 7, [['first', 1, true], ['first', tipP(h, 0.9, 0.6)], ['first', tipP(h, 0.7, 0.3), true], ['first', tipP(h, 0.4, 0.1)]]);
  else chatBurst('done', h, 3, [['done', tipP(h, 0.5, 0.12)]]);
}
function chatOnFall(h) { chatTech('miyako'); chatBurst('fall', h, 5, [['fall', tipP(h, 0.95, 0.5)], ['fall', tipP(h, 0.5, 0.15)]]); }
// 何も起きていない間も、ぽつぽつ流れる（いま手番の人の話が多め）。ここでは投げ銭は出ない
function chatTick() {
  clearTimeout(Chat.timer);
  const quiet = !game || game.finished || !spd() || document.hidden || !$('news').hidden;
  if (!quiet) chatLine('idle', seats[game.turn] || seats[0]);
  Chat.timer = setTimeout(chatTick, (650 + Math.random() * 1100) / Math.max(0.6, spd() || 1));
}
function chatReset() {
  Chat.tok++; Chat.strong = null; techReset();
  const box = $('liveChat');
  if (box) box.innerHTML = '';
  chatTick();
}
