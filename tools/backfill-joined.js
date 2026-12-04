/* One-off: fills in joined/{uid} (when each account was made) for accounts that existed before src/account/joined.js,
   so the admin's "new learners" counts include them. Reads only each account's id and creation time from
   Firebase Auth; prints only counts, never names or emails. Safe to run again: documents already there are left alone.
   Uses the Firebase CLI's sign-in (npx firebase-tools login). Run: node tools/backfill-joined.js */
import { createRequire } from 'module';
import CFG from '../src/config.js';

const require = createRequire(import.meta.url);
const auth = require('firebase-tools/lib/auth');
const PROJECT = 'hala-khaleeji';
const acct = auth.getProjectDefaultAccount(process.cwd()) || auth.getGlobalDefaultAccount();
if (!acct) { console.error('Sign in first: npx firebase-tools login'); process.exit(1); }
const { access_token } = await auth.getAccessToken(acct.tokens.refresh_token, ['https://www.googleapis.com/auth/cloud-platform']);
const H = { Authorization: 'Bearer ' + access_token, 'Content-Type': 'application/json' };

const users = [];
for (let page = ''; ;) {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:batchGet?maxResults=500${page ? '&nextPageToken=' + page : ''}`, { headers: H });
  if (!r.ok) { console.error('Auth said', r.status, await r.text()); process.exit(1); }
  const j = await r.json();
  (j.users || []).forEach(u => users.push({ uid: u.localId, made: +u.createdAt }));
  if (!j.nextPageToken) break;
  page = j.nextPageToken;
}
let added = 0, had = 0;
const now = new Date().toISOString();
for (const u of users.filter(u => u.uid !== CFG.admin && u.made)) {
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/joined?documentId=${encodeURIComponent(u.uid)}`,
    { method: 'POST', headers: H, body: JSON.stringify({ fields: { made: { integerValue: String(u.made) }, at: { timestampValue: now } } }) });
  if (r.ok) added++;
  else if (r.status === 409) had++;
  else { console.error('Firestore said', r.status, await r.text()); process.exit(1); }
}
console.log(`Accounts: ${users.length} (the admin left out). Filled in: ${added}. Already there: ${had}.`);
