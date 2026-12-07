/* How far learners get: reads every learner's saved progress and "Soon" votes from Firestore
   (read only) and prints totals. No names, emails or account ids are printed. The admin box
   on the profile shows the same numbers (both use src/core/stats.js).
   Uses the Firebase CLI's sign-in (npx firebase-tools login), so it needs no extra keys.
   Run: npm run stats */
import { createRequire } from 'module';
import './load-app.js';
import { askTally, learnerStats, wantTally } from '../src/core/stats.js';
import { withDial } from '../src/core/merge.js';
import { DIALECTS } from '../src/data/dialects.js';
import { LEVELS } from '../src/data/levels.js';
import { UNITS } from '../src/data/units.js';
import CFG from '../src/config.js';

const require = createRequire(import.meta.url);
const auth = require('firebase-tools/lib/auth');
const PROJECT = 'hala-khaleeji';

const acct = auth.getProjectDefaultAccount(process.cwd()) || auth.getGlobalDefaultAccount();
if (!acct) { console.error('Sign in first: npx firebase-tools login'); process.exit(1); }
const { access_token } = await auth.getAccessToken(acct.tokens.refresh_token, ['https://www.googleapis.com/auth/cloud-platform']);

/* Firestore REST values -> plain values */
const val = v => 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, val(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(val)
  : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue
  : 'nullValue' in v ? null : Object.values(v)[0];
async function all(col) {
  const out = [];
  for (let page = ''; ;) {
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/${col}?pageSize=300${page ? '&pageToken=' + page : ''}`,
      { headers: { Authorization: 'Bearer ' + access_token } });
    if (!r.ok) { console.error('Firestore said', r.status, await r.text()); process.exit(1); }
    const j = await r.json();
    (j.documents || []).filter(d => d.name.split('/').pop() !== CFG.admin)   /* the admin's own progress isn't a learner's */
      .forEach(d => out.push({ ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, x]) => [k, val(x)])), _id: d.name.split('/').pop() }));
    if (!j.nextPageToken) return out;
    page = j.nextPageToken;
  }
}

/* each learner's dialect copy (dialects/{uid}, see src/account/session.js) is added to their progress */
const DIA = new Map((await all('dialects')).map(d => [d._id, d]));
const S = learnerStats((await all('progress')).map(d => withDial(d.state || {}, DIA.get(d._id))));
const W = wantTally((await all('wants')).map(d => d.lv));
const A = askTally(await all('asks'));
const pct = n => S.n ? Math.round(n / S.n * 100) + '%' : '-';
const pad = n => String(n).padStart(4);

console.log(`\nLearners with saved progress: ${S.n}`);
console.log(`Finished at least one band:   ${S.started} (${pct(S.started)})`);
console.log(`Studied today or yesterday:   ${S.active1}`);
console.log(`Studied in the last 7 days:   ${S.active7}`);
console.log(`Studied in the last 30 days:  ${S.active30}`);
console.log(`XP, median of those started:  ${S.medXP} (highest ${S.maxXP})`);
console.log(`Bands, median of started:     ${S.medBands} of ${S.bandsTotal}`);
console.log(`Current streaks of 3+ days:   ${S.streak3}`);

console.log('\nHow far each learner got (their furthest finished band), by unit:');
S.furthest.forEach(f => console.log(`  ${pad(f.n)}  ${f.lv ? f.lv + ' · ' : ''}${f.t}`));

console.log('\nEach unit: started / wove every band / passed the test, then each band:');
S.units.forEach(u => {
  console.log(`  ${u.lv} · ${u.t}: ${u.started} / ${u.woven} / ${u.test}`);
  u.bands.forEach(b => console.log(`    ${pad(b.done)}  ${pct(b.done).padStart(4)}  ${b.n}`));
});
console.log('\nSide trips (Around the Gulf):');
S.side.forEach(b => console.log(`  ${pad(b.done)}  ${b.n}`));

console.log('\nDaily goal:   ' + S.goals.map(([k, n]) => `${k} ${n}`).join(', '));
console.log('Dialect:      ' + (S.dialects.map(([k, n]) => `${(DIALECTS[k] || { nm: k }).nm} ${n}`).join(', ') || 'nobody yet') + `, not chosen yet ${S.noDialect}, learning a second dialect ${S.twoDialects}`);
console.log('Voice:        ' + S.voices.map(([k, n]) => `${k} ${n}`).join(', '));
console.log('Loose threads waiting, median: ' + S.looseMed);
const soon = LEVELS.filter(l => !UNITS.some(u => u.lv === l.id));
console.log('Waiting for:  ' + soon.map(l => `${l.id} ${W[l.id] || 0}`).join(', '));
console.log(`Home screen:  tapped Add ${A.tapped} (added ${A.accepted}, cancelled ${A.dismissed}), opened from the home screen ${A.home}`);
console.log(`Phone app:    iPhone ${A.ios}, Android ${A.android}, either ${A.either}`);
console.log();
