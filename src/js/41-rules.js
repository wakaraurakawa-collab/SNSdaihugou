// ================================================================
//  大富豪のルールをざっくり：はじめてデビューするとき、対局の前に 6 枚で説明する
//  タイトルの「大富豪のルール」からいつでも見直せる。くわしい説明は「遊び方」
// ================================================================
const mc = (r, s) => `<span class="mc" style="--mc:${s == null ? 'var(--violet)' : SNS_SUIT[s].c}">${s == null ? '' : `<i>${SUIT_SYM[s]}︎</i>`}<b>${r}</b></span>`;
const mcRow = (...cs) => `<span class="mc-row">${cs.join('')}</span>`;
const RULE_STEPS = [
  { t: '先に手札を出し切った人が勝ち', en: 'GOAL',
    h: () => `<p>配られた手札を、順番に1回ずつ場に出していきます。<strong>いちばん早く手札がなくなった人が1位</strong>です。</p>
      <p class="rs-note">このゲームでは、札＝投稿のネタ、札を出す＝「投稿」です。やることはふつうの大富豪と同じです。</p>` },
  { t: '場の札より強い札を出す', en: 'STRENGTH',
    h: () => `<div class="rs-fig">${mcRow(mc(3, 0), mc(4, 1), mc(5, 2))}<span class="rs-dots">…</span>${mcRow(mc('K', 3), mc('A', 0), mc(2, 1), mc('JK'))}</div>
      <p class="rs-scale"><span>弱い</span><i></i><span>強い</span></p>
      <p><strong>3がいちばん弱く、2がいちばん強い</strong>。ジョーカーはそのさらに上です。出せないとき、出したくないときは<strong>パス</strong>。</p>` },
  { t: '出し方は3つ。場と同じ形で', en: 'SHAPES',
    h: () => `<ul class="rs-shapes">
        <li>${mcRow(mc(7, 1))}<span><b>1枚</b></span></li>
        <li>${mcRow(mc(9, 0), mc(9, 2))}<span><b>同じ数字を2〜4枚</b>（ペアなど）</span></li>
        <li>${mcRow(mc(4, 3), mc(5, 3), mc(6, 3))}<span><b>階段</b>：同じマークで続く数字を3〜4枚</span></li>
      </ul>
      <p>場に2枚出ていたら、次の人も2枚。<strong>同じ形・同じ枚数で、より強いもの</strong>を出します。</p>` },
  { t: '全員がパスしたら、場が流れる', en: 'CLEAR',
    h: () => `<p>だれも出せなくなったら場の札は片づけられ（<strong>場が流れる</strong>）、<strong>最後に出した人</strong>が好きな札から始めます。</p>
      <p class="rs-note">強い札で場を取って、弱い札や出しにくい札を先に処理するのがコツです。</p>` },
  { t: '特別なルール', en: 'LOCAL RULES',
    h: () => `<dl class="rs-rules">
        <dt>8切り</dt><dd>8を出すと、その場で場が流れる</dd>
        <dt>革命</dt><dd>同じ数字を4枚出すと、強さが逆転（3が最強に）</dd>
        <dt>縛り</dt><dd>同じマークが続くと、そのマークしか出せない</dd>
        <dt>階段縛り</dt><dd>5→6と続くと、次は7しか出せない</dd>
        <dt>11バック</dt><dd>Jを出すと、場が流れるまで強さが逆転</dd>
        <dt>スペ3返し</dt><dd>ジョーカー1枚には♠3で勝てる</dd>
        <dt>反則上がり</dt><dd>ジョーカー・2・8・♠3（返し）で上がると最下位</dd>
      </dl>
      <p class="rs-note">起きたときに画面で知らせます。タイトルの「対局の設定」で切り替えられます。</p>` },
  { t: 'このゲームだけの決まり', en: 'THIS GAME',
    h: () => `<ul class="rs-list">
        <li><strong>1局＝1ヶ月</strong>。全員の順位が決まると次の月へ進みます。</li>
        <li>順位で<strong>勢い</strong>が増減します。1位（覇権）は＋4、最下位（オワコン）は大きく減ります。</li>
        <li>勢いが<strong>0になると卒業</strong>（ゲームオーバー）。</li>
        <li>最初は<strong>1年契約</strong>。12ヶ月を終えると契約更新の書類が届きます。更新しなければ1年後の登録者数がスコア。<strong>更新</strong>すると卒業するまで続き、覇権を5回取ると、自分から卒業を申し出られます。</li>
        <li>身分の呼び名：覇権＝大富豪、人気者＝富豪、中堅＝平民、過疎＝貧民、オワコン＝大貧民。</li>
      </ul>` },
];
const Rules = { i: 0, done: null, start: false };
function renderRules() {
  const s = RULE_STEPS[Rules.i], last = Rules.i === RULE_STEPS.length - 1;
  $('rulesStep').innerHTML = `<div class="latin">${s.en}　${Rules.i + 1} / ${RULE_STEPS.length}</div><h2 id="rulesTitle">${s.t}</h2><div class="rs-body">${s.h()}</div>`;
  $('rulesDots').innerHTML = RULE_STEPS.map((_, k) => `<i class="${k === Rules.i ? 'on' : ''}"></i>`).join('');
  $('rulesBack').disabled = Rules.i === 0;
  $('rulesNext').textContent = last ? (Rules.start ? 'デビューする' : '閉じる') : '次へ';
  $('rulesSkip').hidden = last;
  $('rulesSkip').textContent = Rules.start ? '説明をとばして始める' : '閉じる';
}
// start：デビューの直前に出す（終わったら done を呼ぶ）。タイトルから開いたときは読むだけ
function openRules(done, start) {
  Rules.i = 0; Rules.done = done || null; Rules.start = !!start;
  renderRules();
  openOverlay('rulesScreen');
}
function closeRules() {
  closeOverlay('rulesScreen');
  store.set('rulesSeen', true);
  const d = Rules.done; Rules.done = null;
  if (d) d();
}
function wireRules() {
  $('rulesNext').onclick = () => { Sound.play('select'); if (Rules.i >= RULE_STEPS.length - 1) closeRules(); else { Rules.i++; renderRules(); } };
  $('rulesBack').onclick = () => { if (Rules.i > 0) { Sound.play('select'); Rules.i--; renderRules(); } };
  $('rulesSkip').onclick = closeRules;
}
