// 郷田の文面を、いま実際に使われる形（上書き・「…」の除去のあと）で /tmp/goda.tsv に書き出す：node test/goda-dump.js
const fs = require('fs'), vm = require('vm');
const files = ['39-pressure.js', '39-lines-more.js', '51-after.js', '52-predict.js'];
let src = fs.readFileSync('src/js/38-notify.js', 'utf8').match(/function straightText[\s\S]*?\n}\n/)[0];
for (const f of files) src += '\n' + fs.readFileSync('src/js/' + f, 'utf8');
// 53 は GUIDE_* など別ファイルの配列にも足すので、足りないものは空で用意
src += '\nvar GUIDE_DEBUT = new Proxy({}, { get: () => [] }), GUIDE_DM = new Proxy({}, { get: () => [] });\n' + fs.readFileSync('src/js/53-lines-extra.js', 'utf8');
if (fs.existsSync('src/js/54-goda.js')) src += '\n' + fs.readFileSync('src/js/54-goda.js', 'utf8');
src += `;globalThis.__out = { PEAK_START, PEAK_MID, PEAK_IDLE, PEAK_FX, PEAK_PASS, PEAK_FINISH, DANGER_START, FALLING_START, FALLING_WEAK, FALLING_STRONG, FALLING_PASS, IDLE_1, IDLE_2, NAG_FX, SUIT_NAG, TITLE_NAG, PASS_NAG, FINISH_NAG, PREDICT_Q: PREDICT_Q.chief, PREDICT_HIT: PREDICT_HIT.chief, PREDICT_MISS: [PREDICT_MISS.chief, PREDICT_MISS.chiefStreak], PREDICT_SELF: PREDICT_SELF.chief, PREDICT_RECALL, AFTER_TOP: AFTER_DM.top.find(r => r[0] === 'peak')[1], AFTER_FALL: AFTER_DM.fall.find(r => r[0] === 'peak')[1] }; globalThis.__st = straightText;`;
const ctx = { NOTE_PR: [], SALES_TONEDEAF: [], performance: { now: () => 0 }, Math, console, pickOf: a => a[0], $: () => null, document: { addEventListener() {} }, spd: () => 1, setTimeout() {}, Wins: [], esc: x => x, clamp: (v, a, b) => Math.max(a, Math.min(b, v)) };
vm.createContext(ctx); vm.runInContext(src, ctx);
const out = [];
const walk = (v, path) => {
  if (typeof v === 'function') { try { v = v(path.includes('DANGER') ? { line: '最下位なら卒業', need: '最下位を避けてください' } : path.includes('rival') ? 'そら' : path.includes('RECALL') || path.includes('FALLING_START') || /\.(top|lost|miyako|multi|set|seq|k3|last)$/.test(path) ? 3 : 'ネタ', 3); } catch (e) { out.push(path + '\tERR ' + e.message); return; } }
  if (Array.isArray(v)) { v.forEach((t, i) => { if (typeof t === 'string') out.push(path + '\t' + ctx.__st(t)); else if (t) walk(t, path + '.' + i); }); return; }
  if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], path + '.' + k);
};
for (const k of Object.keys(ctx.__out)) walk(ctx.__out[k], k);
fs.writeFileSync('/tmp/goda.tsv', out.join('\n'));
const by = {}; for (const l of out) { const p = l.split('\t')[0]; by[p] = (by[p] || 0) + 1; }
console.log('total', out.length, 'pools', Object.keys(by).length);
