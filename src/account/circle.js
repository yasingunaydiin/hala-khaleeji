/* Weaving circles: friends who can see each other's rug, streak and XP.
   Each learner has a private invite code (codes/{code} -> uid). Using a friend's code
   adds each of you to the other's circle (circles/{uid}/members/{friend}), and a friend
   in your circle can read your public card (profiles/{uid}). Never your email.
   firestore.rules checks every step, including that the code really is your friend's. */
import {db,firebase} from './firebase.js';

const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   /* no 0/O or 1/I, easy to read out */
const MAXF=50;
const newCode=()=>{const a=new Uint32Array(8);crypto.getRandomValues(a);return[...a].map(x=>ABC[x%32]).join('')};
const clean=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const pretty=c=>c?c.slice(0,4)+'-'+c.slice(4):'';
const now=()=>firebase.firestore.FieldValue.serverTimestamp();
const cdoc=uid=>db.collection('circles').doc(uid);
const mem=(uid,f)=>cdoc(uid).collection('members').doc(f);

/* your invite code, made the first time you need it */
async function myCode(uid,fresh){
  const snap=await cdoc(uid).get(),old=snap.exists?snap.data().code:'';
  if(old&&!fresh)return old;
  for(let i=0;i<5;i++){
    const c=newCode(),b=db.batch();
    b.set(db.collection('codes').doc(c),{uid});b.set(cdoc(uid),{code:c});
    if(old)b.delete(db.collection('codes').doc(old));
    try{await b.commit();return c}catch(e){if(i===4)throw e}   /* taken: try another */
  }
}
/* use a friend's code: returns their uid, or throws with a reason */
async function addFriend(uid,raw){
  const code=clean(raw);
  if(!/^[A-HJ-NP-Z2-9]{8}$/.test(code))throw new Error('bad');
  const own=await db.collection('codes').doc(code).get();
  if(!own.exists)throw new Error('none');
  const f=own.data().uid;
  if(f===uid)throw new Error('self');
  if((await mem(uid,f).get()).exists)throw new Error('already');
  if((await cdoc(uid).collection('members').get()).size>=MAXF)throw new Error('full');
  const b=db.batch();
  b.set(mem(uid,f),{code,at:now()});b.set(mem(f,uid),{code,at:now()});
  await b.commit();return f;
}
async function removeFriend(uid,f){const b=db.batch();b.delete(mem(uid,f));b.delete(mem(f,uid));await b.commit()}
/* everyone in your circle with their card; people who removed you are tidied away */
async function friends(uid){
  const ms=await cdoc(uid).collection('members').get();
  const out=await Promise.all(ms.docs.map(async d=>{
    try{const p=await db.collection('profiles').doc(d.id).get();return p.exists?{uid:d.id,...p.data()}:{uid:d.id,name:'',empty:true}}
    catch(e){mem(uid,d.id).delete().catch(()=>{});return null}
  }));
  return out.filter(Boolean);
}
/* your card, as friends see it */
const publish=(uid,name,S)=>db.collection('profiles').doc(uid).set({
  name:String(name||'Weaver').slice(0,60),streak:+S.streak||0,last:String(S.last||''),sav:+(S.sav??0)||0,
  xp:+S.xp||0,done:S.done||{},hdr:String(S.hdr||''),updatedAt:now()});

/* deleting your account: leave every friend's circle, and remove your code, circle and card */
async function forgetMe(uid){
  const [ms,snap]=await Promise.all([cdoc(uid).collection('members').get(),cdoc(uid).get()]);
  const b=db.batch();
  ms.docs.forEach(d=>{b.delete(mem(d.id,uid));b.delete(d.ref)});
  if(snap.exists&&snap.data().code)b.delete(db.collection('codes').doc(snap.data().code));
  b.delete(cdoc(uid));b.delete(db.collection('profiles').doc(uid));
  await b.commit();
}

export {MAXF,addFriend,clean,forgetMe,friends,myCode,pretty,publish,removeFriend};
