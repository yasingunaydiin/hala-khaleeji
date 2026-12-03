/* Lists every piece of Arabic Hala can speak, into tools/say.json.
   make_audio.py runs this first; to run it alone: node tools/collect.js */
import fs from 'fs';
import T from './load-app.js';

const S = new Set(), add = t => { if (t && /[؀-ۿ]/.test(t)) S.add(t); };
const grab = q => {
  add(q.say); add(q.lis); add(q.sayL); q.it && add(q.it.ar);
  (q.opts || []).forEach(o => o.ar && add(o.a));
  (q.pairs || []).forEach(p => add(p[0]));
  (q.ctx || []).forEach(b => add(b.ar));
  (q.pass || []).forEach(l => add(l[0]));
  if (q.six) Object.values(q.six.forms).forEach(f => add(f.ar));
};
T.LET.forEach(l => { add(l.ar); add(l.w); });
T.FLAT.forEach(st => {
  (st.items || []).forEach(it => add(it.ar));
  for (let r = 0; r < 40; r++) for (const pr of [false, true]) T.buildLesson(st, pr).forEach(grab);
});
for (let lv = 0; lv < 5; lv++) for (let r = 0; r < 30; r++) {
  T.LET.forEach(l => T.drillQs(l.ar, lv).forEach(grab));
  T.vowelQs(lv).forEach(grab);
}
T.HAR.forEach(v => { add(v.ar); T.HEX[v.k].forEach(x => add(x[0])); });
T.HW.forEach(w => add(w[0]));
fs.writeFileSync(new URL('./say.json', import.meta.url), JSON.stringify([...S]));
console.error('strings:', S.size);
