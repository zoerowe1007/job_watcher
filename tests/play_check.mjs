// Checks the game rules (assets/game.js, assets/play-calc.js).
//   node tests/play_check.mjs        (exit code 1 on any failure)
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
globalThis.document = { addEventListener() {} };
if (typeof globalThis.navigator === 'undefined') globalThis.navigator = {};   // older Node (CI) has no navigator; common.js checks it           // play-calc.js listens for clicks; there is no page here
const JW = require('../assets/common.js');
globalThis.JW = JW;
require('../assets/game.js');
require('../assets/play-calc.js');
const P = JW.play, G = globalThis.GameCalc;
let n = 0;
function eq(a, b, msg) { n++; assert.deepEqual(a, b, msg); }

// streak, levels, weeks
eq(G.streakNext({}, '2026-11-30'), { last: '2026-11-30', count: 1, best: 1 });
eq(G.streakNext({ last: '2026-11-30', count: 2, best: 2 }, '2026-11-30').count, 2);
eq(G.streakNext({ last: '2026-11-30', count: 2, best: 2 }, '2026-12-01').count, 3);
eq(G.streakNext({ last: '2026-11-30', count: 5, best: 5 }, '2026-12-03'), { last: '2026-12-03', count: 1, best: 5 });
eq(G.levelFor(0).name, 'Snow Pup'); eq(G.levelFor(40).name, 'Trail Scout'); eq(G.levelFor(600).name, 'Summit Champion');
eq(G.weekStart('2026-11-30'), '2026-11-30'); eq(G.weekStart('2026-12-06'), '2026-11-30'); eq(G.weekStart('2026-12-07'), '2026-12-07');

// weekly goal: only postings starred since Monday count, each posting once
const log = [{ id: 'a', date: '2026-11-29' }, { id: 'b', date: '2026-11-30' }, { id: 'b', date: '2026-12-01' }, { id: 'c', date: '2026-12-02' }];
let g = P.goalProgress(log, '2026-12-02', 5);
eq([g.week, g.count, g.pct, g.done], ['2026-11-30', 2, 40, false]);
g = P.goalProgress(log, '2026-12-02', 2); eq([g.count, g.pct, g.done], [2, 100, true]);
eq(P.goalProgress([], '2026-12-02', 5).count, 0);

// applied stats: totals, this week, days in a row counted back from today or yesterday
const ap = d => ({ date: d });
eq(P.appliedStats([], '2026-12-02'), { total: 0, week: 0, streak: 0 });
eq(P.appliedStats([ap('2026-11-30'), ap('2026-12-01'), ap('2026-12-02')], '2026-12-02'), { total: 3, week: 3, streak: 3 });
eq(P.appliedStats([ap('2026-11-30'), ap('2026-12-01')], '2026-12-02').streak, 2);           // today still to come
eq(P.appliedStats([ap('2026-11-27'), ap('2026-11-28')], '2026-12-02').streak, 0);           // gap
eq(P.appliedStats([ap('2026-11-29'), ap('2026-12-01')], '2026-12-02'), { total: 2, week: 1, streak: 1 });

// the daily pick: a new, open posting, my role first, the same one every time
const row = (id, o) => Object.assign({ posting_id: id, status: 'open', first_run: false, in_role: false, first_seen: '2026-12-01', last_seen: '2026-12-01' }, o);
const rows = [row('a1'), row('a2', { in_role: true }), row('a3', { in_role: true }), row('old', { first_seen: '2026-11-20', in_role: true }),
  row('start', { first_run: true, in_role: true }), row('gone', { status: 'removed', in_role: true })];
const pick = P.todaysPick(rows);
eq(['a2', 'a3'].includes(pick.posting_id), true); eq(P.todaysPick(rows).posting_id, pick.posting_id);
eq(P.todaysPick([row('x1'), row('x2')]).posting_id.startsWith('x'), true);                  // no role posting: any new one
eq(P.todaysPick([row('s', { first_run: true })]), null); eq(P.todaysPick([]), null);
console.log(`all ${n} game checks pass`);
