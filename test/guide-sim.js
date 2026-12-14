// 担当のおすすめ（seat 0 の方策）に全部従ったときの順位を数える：node test/guide-sim.js [easy|normal|hard|mc30|mc80] [相手] [回数]
const E = require(require('path').join(__dirname, '../src/engine.js'));
global.titlesFor = E.titlesFor;
const D = require(require('path').join(__dirname, '../src/dynasty.js'));
const [pol, opp, runs] = [process.argv[2] || 'hard', process.argv[3] || 'normal', +(process.argv[4] || 300)];
let first = 0, top2 = 0, last = 0, sum = 0, n = 0, N = 0;
for (let seed = 1; seed <= runs; seed++) {
  const rnd = E.mulberry32(seed * 104729);
  const st = D.createDynasty({ houseName: 'sim', roma: 'sim', handle: '@sim' });
  const { seats, prevRanking } = D.seatingFor(st);
  const g = new E.Game({ players: seats.map(h => ({ name: h.name })), rules: D.rulesForEra(st, E.DEFAULT_RULES), prevRanking, rnd });
  g.newRound(); N = seats.length;
  let steps = 0;
  while (!g.finished && steps++ < 3000) {
    const p = g.turn;
    let ch;
    if (p === 0) ch = pol.startsWith('mc') ? E.aiChooseMC(g, 0, rnd, +pol.slice(2) || 30) : E.aiChoose(g.viewFor(0), pol, {}, rnd);
    else ch = E.aiChoose(g.viewFor(p), opp, D.TEMPERS.find(t => t.key === seats[p].temper).persona, rnd);
    if (ch) g.play(p, ch); else if (g.canPass(p)) g.pass(p); else break;
  }
  if (!g.finished) continue;
  const r = g.ranking.indexOf(0) + 1;
  n++; sum += r; if (r === 1) first++; if (r <= 2) top2++; if (r === N) last++;
}
console.log(`${pol} vs ${opp}: seats ${N} games ${n} | 1位 ${(100 * first / n).toFixed(0)}% | 2位以内 ${(100 * top2 / n).toFixed(0)}% | 最下位 ${(100 * last / n).toFixed(0)}% | 平均順位 ${(sum / n).toFixed(2)}`);
