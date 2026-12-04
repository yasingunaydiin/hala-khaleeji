/* "Soon" votes: on a level that isn't written yet, learners tap Soon to say they're waiting for it.
   One document per learner, wants/{uid} = {lv: ['B1', ...], at}. Each learner can only read and change
   their own; only the admin (admin in src/config.js) can read them all, along with everyone's progress. See firestore.rules. */
import {db,firebase} from './firebase.js';
import CFG from '../config.js';

const isAdmin=uid=>!!uid&&uid===CFG.admin;
const wdoc=uid=>db.collection('wants').doc(uid);
let MINE={uid:'',lv:null};

/* the levels this learner is waiting for */
async function myWants(uid){
  if(MINE.uid===uid&&MINE.lv)return MINE.lv;
  const s=await wdoc(uid).get();   /* throws if it can't be read: then nothing is saved over it */
  const lv=new Set(s.exists?s.data().lv||[]:[]);
  MINE={uid,lv};return lv;
}
/* switch a vote on or off; resolves to the new state, or throws and leaves the vote as it was */
async function setWant(uid,id,on){
  const lv=new Set(await myWants(uid));on?lv.add(id):lv.delete(id);
  if(lv.size)await wdoc(uid).set({lv:[...lv],at:firebase.firestore.FieldValue.serverTimestamp()});
  else await wdoc(uid).delete();
  MINE={uid,lv};return on;
}
/* admin only: everyone's saved progress and votes, for the totals on the profile (src/core/stats.js) */
async function adminData(){
  const[p,w]=await Promise.all([db.collection('progress').get(),db.collection('wants').get()]);
  const states=[],votes=[];
  p.forEach(d=>{const x=d.data();if(d.id!==CFG.admin&&x&&x.state)states.push(x.state)});   /* the admin's own progress isn't a learner's */
  w.forEach(d=>{if(d.id!==CFG.admin)votes.push(d.data().lv||[])});
  return{states,votes};
}
const forgetWants=uid=>{MINE={uid:'',lv:null};return wdoc(uid).delete()};

export {adminData,forgetWants,isAdmin,myWants,setWant};
