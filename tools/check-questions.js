/* Generates thousands of lessons and practice runs and checks every question:
   options are unique, the right answer is among them, and every sound has a recording.
   Run: npm run check */
import fs from 'fs';
import T from './load-app.js';
import {VOICES} from '../src/data/voices.js';
import {VARS, applyDialect, scoped} from '../src/data/variants.js';
import {EX} from '../src/data/explain.js';
import {FLAT} from '../src/data/units.js';

const list = JSON.parse(fs.readFileSync(new URL('./say.json', import.meta.url)));
const said = new Set(list.map(x => x.t));
/* every listed sound must also have its files in public/audio/<voice>/ (same name scheme as src/core/audio.js):
   in all twelve voices, or for text typical of some countries, in those countries' voices */
const audioId = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const voices = Object.keys(VOICES).flatMap(c => [c + '-m', c + '-f']);
const missing = list.flatMap(({ t, c }) => voices.filter(v => !c.length || c.includes(v.split('-')[0]))
  .filter(v => !fs.existsSync(new URL(`../public/audio/${v}/${audioId(t)}.m4a`, import.meta.url))).map(v => `${t} (${v})`));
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
  const sounds = [q.say, q.lis, q.sayL, ...(q.ctx || []).map(b => b.ar), ...(q.pass || []).map(l => l[0]), ...(q.six ? Object.values(q.six.forms).map(f => f.ar) : [])];
  if (q.y === 'match' && q.pairs.some(p => p[0] == null || p[1] == null)) bad.push(`${tag}: empty match pair`);
  if (q.y === 'match' && q.pairs.length < 2) bad.push(`${tag}: fewer than 2 match pairs`);
  for (const t of sounds) if (t && /[؀-ۿ]/.test(t) && !said.has(t)) bad.push(`${tag}: no recording for ${t}`);
};
/* every dialect's own lines must replace a line the course has (src/data/variants.js) */
{const lines = new Set();
  scoped.forEach(st => { if (st.g) lines.add(st.g); (st.items || []).forEach(i => lines.add(i.ar)); (st.chat || []).forEach(c => { lines.add(c.them.ar); lines.add(c.you.ar); });
    (st.talk || []).forEach(t => lines.add(t.ar)); (st.read || []).forEach(r => lines.add(r[0])); (st.fill || []).forEach(f => lines.add(f.full)); });
  for (const [d, m] of Object.entries(VARS)) for (const k of m.keys()) if (!lines.has(k)) bad.push(`${d}: "${k}" isn't a line in the course (changed or misspelt?)`);}
/* lesson explanations (src/data/explain.js): each belongs to a real band, its links are https, and in a band a dialect
   changes it quotes no Arabic word or phrase that a dialect replaces (the explanation would then disagree with the lesson) */
{const ids = new Set(FLAT.map(s => s.id)), inScope = new Set(scoped.map(s => s.id));
  for (const [id, [t, ...lk]] of Object.entries(EX)) {
    if (!ids.has(id)) bad.push(`explain: "${id}" isn't a band`);
    for (const l of lk) { const [nm, u] = l.split('|'); if (!nm || !/^https:\/\/\S+$/.test(u || '')) bad.push(`explain ${id}: bad link "${l}"`); }
    if (!inScope.has(id)) continue;
    const runs = t.match(/[\u0621-\u065F\u0670-\u06D3]+(?: [\u0621-\u065F\u0670-\u06D3]+)*/g) || [];
    const bits = new Set(runs.flatMap(r => [r, ...r.split(' ')]));
    for (const [d, m] of Object.entries(VARS)) for (const b of bits) { const v = m.get(b) || m.get(b + '؟'); if (v && !v.full && v.ar !== b) bad.push(`explain ${id}: quotes ${b}, which ${d} replaces with ${v.ar}`); }
  }}
/* the course as written, then each dialect with its own lines */
for (const d of ['kw', ...Object.keys(VARS)]) {
applyDialect(d);
const D = d === 'kw' ? '' : d + ': ';
/* within a unit, two words with the same Arabic or the same English would make a question with two right answers */
T.UNITS.forEach(u => u.st.forEach(st => {
  if (!st.items) return;
  const pool = st.pool;   /* the words a band's questions draw their options from */
  for (const f of st.six ? ['ar'] : ['ar', st.m || 'en']) {
    const seen = new Map();
    pool.forEach(it => { const k = it[f]; if (seen.has(k) && seen.get(k) !== it) bad.push(`${D}${u.t} / ${st.n}: "${k}" used twice`); seen.set(k, it); });
  }
}));
for (let r = 0; r < (d === 'kw' ? 30 : 6); r++) {
  T.FLAT.forEach(st => [false, true].forEach(pr => T.buildLesson(st, pr).forEach(q => check(q, D + st.n))));
  for (let lv = 0; lv < 5; lv++) {
    T.LET.forEach(l => T.drillQs(l.ar, lv).forEach(q => check(q, `${l.nm} level ${lv + 1}`)));
    T.vowelQs(lv).forEach(q => check(q, `short vowels level ${lv + 1}`));
  }
  T.UNITS.forEach((u, i) => {
    const t = T.buildTest([u], 15);
    if (t.length < 15) bad.push(`unit test ${u.t}: only ${t.length} questions`);
    t.forEach(q => check(q, `${D}unit test ${u.t}`));
    if (i) T.buildTest(T.UNITS.slice(0, i), 20).forEach(q => check(q, `${D}jump test to ${u.t}`));
  });
}
}
applyDialect('kw');
missing.forEach(t => bad.push(`audio file missing for ${t}`));
console.log(`${n} questions checked, ${bad.length} problems`);
[...new Set(bad)].slice(0, process.env.ALL ? 1e9 : 20).forEach(b => console.log('  ' + b));
process.exitCode = bad.length ? 1 : 0;
