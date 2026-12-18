/* Writes test/sync-cases.json: saved-progress pairs merged by the website's own code (src/core/merge.js).
   The phone apps run the same pairs through their own merge and must get exactly the same result, so a
   learner's progress is merged the same way on the website, on Android and on iPhone.
   Run: node tools/sync-cases.js   (again whenever merge.js changes, then run the apps' tests) */
import {writeFileSync, mkdirSync} from 'node:fs';
import {blank, merge, withDial, dialPart} from '../src/core/merge.js';

/* a fixed random sequence, so the file only changes when merge.js does */
let seed = 20261218;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = a => a[Math.floor(rnd() * a.length)];
const maybe = (p, f) => (rnd() < p ? f() : undefined);

const BANDS = ['0-0', '0-7', '1-2', '2-0', '2-3', 'A1.0-1', 'A1.4-2', 'A2.1-0', 'B1.3-4'];
const UNITS = ['0', '1', '2', 'A1.0', 'A1.4', 'A2.1', 'B1.3'];
const DIALS = ['kw', 'bh', 'qa', 'ae', 'om', 'sa', 'xx', '', undefined];
/* days as the website writes them: no leading zeros */
const DAYS = ['', '2026-1-5', '2026-12-17', '2026-12-18', '2026-12-9', '2025-12-31', '2026-2-28', undefined];
const WORDS = ['هلا', 'شلونك؟', 'زين', 'مرة', 'ماكو'];

const numish = n => pick([n, n, n, String(n), n + 0.5]);   /* saved values are sometimes strings or odd numbers */
const map = (keys, f) => { const o = {}; for (const k of keys) if (rnd() < 0.5) o[k] = f(); return o; };
const rv = () => { const o = {}; for (let i = 0; i < 4; i++) if (rnd() < 0.4) o[pick(BANDS) + '~' + pick(WORDS)] = {s: Math.floor(rnd() * 3), d: pick(DAYS.filter(Boolean))}; return o; };
const rec = () => ({done: map(BANDS, () => numish(1 + Math.floor(rnd() * 3))), tests: map(UNITS, () => Math.floor(rnd() * 101)), rv: rv()});

function state() {
  const s = {};
  const set = (k, f) => { const v = maybe(0.85, f); if (v !== undefined) s[k] = v; };
  set('xp', () => numish(Math.floor(rnd() * 3000)));
  set('streak', () => Math.floor(rnd() * 60));
  set('last', () => pick(DAYS));
  set('day', () => pick(DAYS));
  set('dx', () => Math.floor(rnd() * 90));
  set('done', () => map(BANDS, () => numish(1 + Math.floor(rnd() * 3))));
  set('hdr', () => pick(['', '', '2-1', 'A1.0-3']));
  set('lm', () => map(['ا', 'ب', 'ع', 'ق'], () => Math.floor(rnd() * 7)));
  set('tests', () => map(UNITS, () => Math.floor(rnd() * 101)));
  set('goal', () => pick([0, 15, 30, 50, 80, '50']));
  set('sav', () => pick([0, 1, 2, null]));
  set('svd', () => pick(['', '2026-12-10:1', '2026-11-2:2']));
  set('rv', rv);
  set('vc', () => pick(['', 'kw-m', 'bh-f', 'sa-m']));
  set('vct', () => pick([0, 1765000000000, 1766000000000, 1766000000000]));
  set('dial', () => pick(DIALS));
  set('dlt', () => pick([0, 1765500000000, 1766100000000, 1766100000000]));
  set('dl', () => { const o = {}; for (const d of ['bh', 'qa', 'ae', 'om', 'sa']) if (rnd() < 0.35) o[d] = pick([rec(), {}, {done: {'2-0': 3}}]); return o; });
  return s;
}

const cases = [];
/* hand-written edge cases first */
cases.push({a: null, b: null});
cases.push({a: {}, b: {done: {'0-0': 3}}});
cases.push({a: {last: '2026-12-9', streak: 4}, b: {last: '2026-12-10', streak: 1}});    /* 9 and 10: compared as days, not as text */
cases.push({a: {day: '2026-12-18', dx: 20}, b: {day: '2026-12-18', dx: 35}});
cases.push({a: {day: '2026-12-17', dx: 80}, b: {day: '2026-12-18', dx: 5}});
cases.push({a: {sav: null, last: '2026-12-18'}, b: {sav: 2, last: '2026-12-1'}});
cases.push({a: {dial: 'zz', dlt: 5}, b: {dial: 'qa', dlt: 4}});
cases.push({a: {rv: {'2-0~هلا': {s: 2, d: '2026-12-20'}}}, b: {rv: {'2-0~هلا': {s: 0, d: '2026-12-19'}}}});
cases.push({a: {rv: {'2-0~هلا': {s: 1, d: '2026-12-20'}}}, b: {rv: {'2-0~هلا': {s: 1, d: '2026-12-19'}}}});
for (let i = 0; i < 400; i++) cases.push({a: maybe(0.95, state) ?? null, b: maybe(0.9, state) ?? null});

const out = {
  note: 'Made by tools/sync-cases.js from src/core/merge.js. Each case: merge(a,b) must give "merged", and withDial(merged, dialPart(b)) must give "withDial".',
  cases: cases.map(({a, b}) => {
    const merged = merge(a, b);
    const wd = withDial(merged, b ? dialPart(Object.assign(blank(), b)) : null);
    return {a, b, merged: JSON.parse(JSON.stringify(merged)), withDial: JSON.parse(JSON.stringify(wd))};
  }),
};
mkdirSync('test', {recursive: true});
writeFileSync('test/sync-cases.json', JSON.stringify(out, null, 1) + '\n');
console.log(`test/sync-cases.json: ${out.cases.length} cases`);
