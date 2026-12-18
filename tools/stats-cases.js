/* Writes test/stats-cases.json: the admin's totals (src/core/stats.js) worked out by the website's own code from the
   saved states in test/sync-cases.json, on a fixed date. The phone apps compute the same totals from the same states
   and must get the same numbers. Run: node tools/stats-cases.js   (again whenever stats.js or sync-cases.json changes) */
import {readFileSync, writeFileSync} from 'node:fs';

globalThis.window = globalThis;
globalThis.Audio = function () {};
const TODAY = '2026-12-19';
const [y, m, d] = TODAY.split('-').map(Number);
const fixed = new Date(y, m - 1, d, 12).getTime();
Date.now = () => fixed;   /* "active today" and the like are counted from this day */

const {learnerStats, joinTally} = await import('../src/core/stats.js');
const sync = JSON.parse(readFileSync('test/sync-cases.json', 'utf8'));
const states = sync.cases.map(c => c.withDial);
/* account creation times around the fixed day, for the new-learner counts */
const made = [0, 0, 1, 1, 1, 2, 5, 6, 7, 13, 20, 29, 30, 40].map(k => fixed - k * 864e5);
writeFileSync('test/stats-cases.json', JSON.stringify({today: TODAY, states, stats: learnerStats(states), made, joins: joinTally(made)}));
console.log(`test/stats-cases.json: ${states.length} states`);
