/* When each learner made their account, for the admin's "new learners" counts. One document per learner:
   joined/{uid} = {made, at}: made is the account's creation time (ms, from Firebase Auth), at is when this was saved.
   Written once, at a sign-in; it can't be changed afterwards. Each learner can read their own; only the admin reads them all (firestore.rules).
   Accounts made before this existed were filled in once by tools/backfill-joined.js. */
import {db,firebase} from './firebase.js';

const SENT='hala-joined';
function noteJoined(u){
  let s=[];try{s=JSON.parse(localStorage.getItem(SENT))||[]}catch(e){}
  if(s.includes(u.uid))return;
  const made=Date.parse(u.metadata&&u.metadata.creationTime)||Date.now();
  const mark=()=>{s.push(u.uid);try{localStorage.setItem(SENT,JSON.stringify(s))}catch(e){}};
  /* look first (it can't be changed once made); on any error try again at the next sign-in */
  const d=db.collection('joined').doc(u.uid);
  d.get().then(x=>x.exists?mark():d.set({made,at:firebase.firestore.FieldValue.serverTimestamp()}).then(mark)).catch(()=>{});
}
const forgetJoined=uid=>db.collection('joined').doc(uid).delete();

export {forgetJoined,noteJoined};
