/* Writes the course for the phone apps: one JSON file per dialect, made from the same files the website uses
   (src/data), so the apps never keep a second copy of the course. Each file has the units and bands with
   that dialect's own words already swapped in (src/data/variants.js), plus what lessons need around them:
   explanations, MSA forms, letters, short vowels and word meanings for the tap-a-word hints.
   Run: npm run app:content   (the Android build runs it too) */
import {mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

globalThis.window = globalThis;
globalThis.Audio = function () {};
const {UNITS, FLAT} = await import('../src/data/units.js');
const {applyDialect, TC} = await import('../src/data/variants.js');
const {DIALECTS} = await import('../src/data/dialects.js');
const {LEVELS, PASS, LMAX} = await import('../src/data/levels.js');
const {VOICES, DEFAULT_VOICE} = await import('../src/data/voices.js');
const {exOf} = await import('../src/data/explain.js');
const {msaOf} = await import('../src/data/msa.js');
const {GLOSS} = await import('../src/data/gloss.js');
const {LET, forms} = await import('../src/data/letters.js');
const {HAR, HC, HW, HEX} = await import('../src/data/harakat.js');
const {MOT, CM, SCC} = await import('../src/data/art.js');
const {SCN} = await import('../src/data/scenes.js');
const {DAYS} = await import('../src/data/festive.js');
const {YEARLY, HIJRI, EVENTS} = await import('../src/data/gulfdays.js');
const sharp = (await import('sharp')).default;

const out = process.argv[2] || 'android/app/src/main/assets/content';
mkdirSync(out, {recursive: true});

/* only the fields a lesson reads; empty ones are left out to keep the files small */
const clean = o => JSON.parse(JSON.stringify(o, (k, v) => (v === '' || v === undefined || (Array.isArray(v) && !v.length) ? undefined : v)));
const item = (it, st) => ({ar: it.ar, tr: it.tr, en: it.en, note: it.note, c: it.c, rg: it.rg, cs: it.cs, az: it.az,
  msa: st.u.shared ? undefined : msaOf(it) || undefined});
const band = st => ({
  id: st.id, n: st.n, arn: st.arn, g: st.g, k: st.k, m: st.m, L: st.L, rev: st.rev, P: st.P, mot: st.mot,
  items: st.items && st.items.map(it => item(it, st)),
  chat: st.chat, ask: st.ask, qs: st.qs, read: st.read, talk: st.talk, who: st.who, fill: st.fill, six: st.six,
  ex: exOf(st) || undefined,
});
const unit = u => ({key: u.key, lv: u.lv, li: u.li, t: u.t, ar: u.ar, c: u.c, sc: u.sc, shared: u.shared, free: u.free, tip: u.tip,
  st: u.st.map(band)});

const shared = {
  levels: LEVELS, pass: PASS, lmax: LMAX,
  dialects: DIALECTS, voices: VOICES, defaultVoice: DEFAULT_VOICE,
  letters: LET.map(l => ({...l, forms: forms(l.ar)})),
  harakat: HAR, hc: HC, hw: HW, hex: HEX,
  /* the profile's landmarks: each country's six names (their drawings are lm/<country>-<n>.png) and colour */
  scenes: Object.fromEntries(Object.entries(SCN).map(([k, v]) => [k, v.map(x => x.t)])), scc: SCC,
  /* special days (src/ui/festive.js): the banner, its colours and confetti; in order, the first that matches shows */
  days: Object.entries(DAYS).map(([key, d]) => ({key, ...d})),
  /* the admin's "Coming up" list (src/data/gulfdays.js), as objects */
  gulf: {
    yearly: YEARLY.map(([m, d, len, name, c, idea]) => ({m, d, len, name, c, idea})),
    hijri: HIJRI.map(([m, d, name, c, idea]) => ({m, d, name, c, idea})),
    events: EVENTS.map(([from, to, name, c, idea]) => ({from, to, name, c, idea})),
  },
  gloss: [...GLOSS].map(([ar, g]) => [ar, g.tr || '', g.en || '']),
};
writeFileSync(join(out, 'shared.json'), JSON.stringify(clean(shared)));

for (const d of Object.keys(DIALECTS)) {
  applyDialect(d);
  /* text → the countries whose voices recorded it (some text plays only in those voices) */
  const tc = Object.fromEntries([...TC].map(([t, cs]) => [t, cs]));
  const data = {dialect: d, units: UNITS.map(unit), textCountries: tc};
  writeFileSync(join(out, `course-${d}.json`), JSON.stringify(clean(data)));
}
applyDialect('kw');

/* each band's woven pattern (src/ui/patterns.js) as a small image tile the app repeats across the band:
   pat/<band id>.png, and pat/c-<country>.png for the country side trips */
mkdirSync(join(out, 'pat'), {recursive: true});
const tile = (svg, file) => sharp(Buffer.from(svg), {density: 72 * 3}).png().toFile(join(out, 'pat', file));
const motOf = s => MOT[(Math.max(0, UNITS.indexOf(s.u)) * 5 + s.si) % MOT.length];
await Promise.all([
  ...FLAT.map(s => tile(s.mot ? CM[s.mot] : motOf(s)(s.u.c), s.id + '.png')),
  ...Object.keys(CM).map(c => tile(CM[c], 'c-' + c + '.png')),
]);
/* the landmark drawings as white shapes with see-through openings, which the app tints (src/ui/profile.js lmArt):
   the openings are cut out with a mask, black shade stays black */
mkdirSync(join(out, 'lm'), {recursive: true});
const lmPng = (art, file) => {
  const mask = art.replace(/fill="currentColor"/g, 'fill="#010101"').replace(/#000"/g, '#fff"').replace(/stroke="currentColor"/g, 'stroke="#fff"').replace(/#010101/g, '#000');
  const body = art.replace(/currentColor/g, '#fff');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -10 200 120" width="200" height="120"><defs><mask id="m" maskUnits="userSpaceOnUse" x="0" y="-10" width="200" height="120"><rect x="0" y="-10" width="200" height="120" fill="#000"/>${mask}</mask></defs><g mask="url(#m)">${body}</g></svg>`;
  return sharp(Buffer.from(svg), {density: 72 * 3}).png().toFile(join(out, 'lm', file));
};
await Promise.all(Object.entries(SCN).flatMap(([k, v]) => v.map((x, i) => lmPng(x.s, `${k}-${i}.png`))));
console.log(`${out}: shared.json and course-{${Object.keys(DIALECTS).join(',')}}.json, ${FLAT.length} bands`);
