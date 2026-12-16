/* Where visitors come from, for the admin's "Where learners come from" counts. Works without cookies or Analytics.
   A link with utm_ tags (the QR on the printed cards is ?utm_source=cafe&utm_medium=qr) names a source like "cafe/qr".
   When someone arrives on such a link, one visits/{id} = {src, at} is saved, once per browser tab (sessionStorage),
   with nothing that says who they are. If they make an account in that same visit, joined/{uid} gets src too (joined.js).
   Anyone can add a visit; only the admin can read them (firestore.rules).
   Loaded first in main.js: dialAsk.js tidies ?d= out of the address when it loads, which would take the tags with it. */
import {db,firebase} from './firebase.js';

const KEY='hala-src';
const clean=v=>String(v||'').toLowerCase().replace(/[^a-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,30);

/* the source in this address: source/medium/campaign, as far as they are given */
const here=(()=>{try{const q=new URLSearchParams(location.search),p=['utm_source','utm_medium','utm_campaign'].map(k=>clean(q.get(k)));
  return p[0]?p.filter(Boolean).join('/').slice(0,60):''}catch(e){return''}})();

let seen='';try{seen=sessionStorage.getItem(KEY)||''}catch(e){}
if(here&&here!==seen){
  try{sessionStorage.setItem(KEY,here)}catch(e){}
  if(db)db.collection('visits').add({src:here,at:firebase.firestore.FieldValue.serverTimestamp()}).catch(()=>{});
}
/* the source of this visit, for a new account: '' when they came some other way */
const visitSource=()=>here||seen;

/* how the admin box names a source */
const NAMES={'cafe/qr':'QR cards','instagram/social':'Instagram'};
const sourceName=s=>{const[a,b,...c]=s.split('/'),n=NAMES[a+'/'+b];return n?n+(c.length?' · '+c.join('/'):''):s};

export {sourceName,visitSource};
