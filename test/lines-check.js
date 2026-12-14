// 事務所の人の文面（39-pressure.js ＋ 39-lines-more.js）を全部呼び出して、壊れた文・重複がないか数える：node test/lines-check.js
const fs = require('fs'), vm = require('vm');
const src = fs.readFileSync('src/js/39-pressure.js', 'utf8') + '\n' + fs.readFileSync('src/js/39-lines-more.js', 'utf8') + `
;globalThis.__out = { PEAK_START, PEAK_MID, PEAK_IDLE, PEAK_FX, PEAK_PASS, PEAK_FINISH, DANGER_START, FALLING_START, FALLING_WEAK, FALLING_STRONG, FALLING_PASS, IDLE_1, IDLE_2, NAG_FX, SUIT_NAG, TITLE_NAG, PASS_NAG, FINISH_NAG, COMPANY_LINES, FOUL_COMPANY, FOUL_COMPANY_MORE, COMPANY_FOLLOW, FOUL_MANAGER, SALES_PR_LINES, SALES_OFFER_LINES, SALES_TONEDEAF, STAFF_LINES, NOTE_PR };`;
const ctx = { NOTE_PR: [], performance: { now: () => 0 }, Math, console, pickOf: a => a[0] };
vm.createContext(ctx); vm.runInContext(src, ctx);
let total = 0, bad = 0; const all = [];
const walk = (v, path) => {
  if (typeof v === 'function') v = v({ line: 'LINE', need: 'NEED' }.line ? (path.includes('DANGER') ? { line: '最下位なら卒業', need: '最下位を避けてください' } : path.includes('STAFF') ? 0 : 'ネタ') : 0, 3);
  if (Array.isArray(v)) { if (v.every(x => typeof x === 'string' || x === null || Array.isArray(x))) { for (const t of v) if (typeof t === 'string') { total++; all.push(t); if (/undefined|NaN|\[object/.test(t)) { bad++; console.log('BAD', path, t); } } else if (Array.isArray(t)) walk(t, path); } return; }
  if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], path + '.' + k);
};
for (const k of Object.keys(ctx.__out)) { const before = total; walk(ctx.__out[k], k); console.log(k.padEnd(18), total - before); }
const dup = all.filter((t, i) => all.indexOf(t) !== i);
console.log('total', total, 'bad', bad, 'dups', dup.length, dup.slice(0, 5));
