/* Generates thousands of lessons and practice runs and checks every question:
   options are unique, the right answer is among them, and every sound has a recording.
   Run: npm run check */
import fs from 'fs';
import T from './load-app.js';

const said = new Set(JSON.parse(fs.readFileSync(new URL('./say.json', import.meta.url))));
let n = 0; const bad = [];
const check = (q, tag) => {
  n++;
  if (q.y === 'mcq') {
    const ks = q.opts.map(o => o.k);
    if (new Set(ks).size !== ks.length) bad.push(`${tag}: repeated option in "${q.p}"`);
    if (!ks.includes(q.ans)) bad.push(`${tag}: answer missing from "${q.p}"`);
    if (ks.length < 3) bad.push(`${tag}: fewer than 3 options in "${q.p}"`);
  }
  if (q.y === 'match' && new Set(q.pairs.map(p => p[1])).size !== q.pairs.length) bad.push(`${tag}: repeated match pair`);
  for (const t of [q.say, q.lis, q.sayL]) if (t && /[؀-ۿ]/.test(t) && !said.has(t)) bad.push(`${tag}: no recording for ${t}`);
};
for (let r = 0; r < 30; r++) {
  T.FLAT.forEach(st => [false, true].forEach(pr => T.buildLesson(st, pr).forEach(q => check(q, st.n))));
  for (let lv = 0; lv < 5; lv++) {
    T.LET.forEach(l => T.drillQs(l.ar, lv).forEach(q => check(q, `${l.nm} level ${lv + 1}`)));
    T.vowelQs(lv).forEach(q => check(q, `short vowels level ${lv + 1}`));
  }
  T.UNITS.forEach((u, i) => {
    const t = T.buildTest([u], 15);
    if (t.length < 15) bad.push(`unit test ${u.t}: only ${t.length} questions`);
    t.forEach(q => check(q, `unit test ${u.t}`));
    if (i) T.buildTest(T.UNITS.slice(0, i), 20).forEach(q => check(q, `jump test to ${u.t}`));
  });
}
console.log(`${n} questions checked, ${bad.length} problems`);
[...new Set(bad)].slice(0, 20).forEach(b => console.log('  ' + b));
process.exitCode = bad.length ? 1 : 0;
