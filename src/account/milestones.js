/* The learner milestone everyone sees (100, 200, 300 learners…): one public document, milestones/learners = {n, at}.
   Only the admin can write it: their admin box does, when its Learners count passes a new hundred (src/ui/profile.js).
   Anyone can read it, for the "Achievement unlocked" card (src/ui/milestone.js). See firestore.rules. */
import {db,firebase} from './firebase.js';

const doc=()=>db.collection('milestones').doc('learners');
/* {n, at (ms)} or null */
const getMilestone=()=>db?doc().get().then(d=>{const x=d.exists&&d.data();return x&&+x.n?{n:+x.n,at:x.at&&x.at.toMillis?x.at.toMillis():0}:null}):Promise.resolve(null);
/* the admin's count: saves the hundred it has reached if that is higher than the saved one (and above 100, which is built in) */
async function noteMilestone(count){
  const n=Math.floor(count/100)*100;if(!db||n<=100)return;
  const cur=await getMilestone();if(cur&&cur.n>=n)return;
  await doc().set({n,at:firebase.firestore.FieldValue.serverTimestamp()});
}

export {getMilestone,noteMilestone};
