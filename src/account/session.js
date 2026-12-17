/* Who is signed in, loading their progress and saving it to the cloud. */
import {errText,msg,setMode} from './authView.js';
import {forgetMe,publish} from './circle.js';
import {forgetWants} from './wants.js';
import {flushAsks,forgetAsks,noteHome} from './asks.js';
import {forgetJoined,noteJoined} from './joined.js';
import {forgetFixed} from './fixed.js';
import {checkThanks,dropThanks} from '../ui/thanks.js';
import {auth,db,firebase} from './firebase.js';
import {KEY,LKEY,S,blank,dialPart,merge,readLocal,save,setLKey,setS,withDial} from '../core/store.js';
import {doneView} from '../core/progress.js';
import {render} from '../ui/router.js';

const GKEY='hala-guest';
let ME=null,syncState='',cloudT=0,authReady=false,deleting=false;
const HKEY='hala-was-in';
const isHolding=()=>holding;
const wasIn=()=>{try{return localStorage.getItem(HKEY)==='1'}catch(e){return false}};
/* everyone signs in before learning; GKEY is only cleared, from the days when guests could skip it */
const needAuth=()=>!!auth&&!ME;
/* the name friends see: never part of the email */
const friendName=()=>((ME&&ME.displayName)||'Weaver').trim();
const myName=()=>((ME&&ME.displayName)||(ME&&ME.email||'').split('@')[0]||'Learner').trim();
const progDoc=()=>db.collection('progress').doc(ME.uid);
/* the dialect choice and each dialect's progress are also kept in dialects/{uid}: an older copy of the app,
   still open somewhere, saves progress/{uid} without them, but never touches this one */
const dialDoc=()=>db.collection('dialects').doc(ME.uid);
/* the uid whose cloud copy has been merged into S. Until it is, nothing is sent: S may still be only this
   device's copy, and sending it would overwrite progress made on another device */
let cloudIn='';
/* true while a learner's page waits for the cloud copy (no usable copy on this device): the router shows the loading diamonds */
let holding=false;
function cloudSave(){
  if(!db||!ME||deleting||cloudIn!==ME.uid)return;
  clearTimeout(cloudT);syncState='saving';
  cloudT=setTimeout(async()=>{
    try{await progDoc().set({state:JSON.parse(JSON.stringify(S)),updatedAt:firebase.firestore.FieldValue.serverTimestamp()});syncState='saved'}
    catch(e){syncState='error'}
    try{if(ME&&!deleting&&(S.dlt||Object.keys(S.dl||{}).length))await dialDoc().set({...JSON.parse(JSON.stringify(dialPart(S))),updatedAt:firebase.firestore.FieldValue.serverTimestamp()})}
    catch(e){}
    /* the card friends in your circle see */
    try{if(ME&&!deleting)await publish(ME.uid,friendName(),{...S,done:doneView()})}
    catch(e){}
  },700);
}
async function onUser(u){
  ME=u;cloudIn='';setLKey(KEY+':'+u.uid);flushAsks(u.uid).catch(()=>{});noteHome(u.uid);noteJoined(u);checkThanks(u.uid);try{localStorage.setItem(HKEY,'1')}catch(e){}
  const mine=readLocal(LKEY),guest=readLocal(KEY);
  let st=merge(mine,null);
  if(guest){st=merge(st,guest)}
  /* this device has a copy with a dialect chosen: show it now rather than wait for the cloud. Without one
     (a new device, or a copy from before dialects) wait, so a returning learner is not asked to pick a dialect again */
  const early=!!(mine&&mine.dlt);
  if(early){setS(st);render()}else holding=true;
  const [ps,ds]=await Promise.all([progDoc().get().then(snap=>({snap}),()=>({})),dialDoc().get().catch(()=>null)]);
  holding=false;
  if(!ME||ME.uid!==u.uid)return;
  if(early)st=S;   /* with anything done while the cloud copy was on its way */
  if(ps.snap){if(ps.snap.exists){const d=ps.snap.data();if(d&&d.state)st=merge(st,d.state)}syncState='saved'}
  else syncState='error';
  if(ds&&ds.exists)st=withDial(st,ds.data());
  setS(st);cloudIn=u.uid;
  if(guest){try{localStorage.removeItem(KEY)}catch(e){}}
  try{localStorage.removeItem(GKEY)}catch(e){}
  save();render();
}
function onSignedOut(){
  try{localStorage.removeItem(HKEY)}catch(e){}
  ME=null;cloudIn='';holding=false;dropThanks();flushAsks('');setLKey(KEY);setS(Object.assign(blank(),readLocal(KEY)||{}));
  try{localStorage.removeItem(GKEY)}catch(e){}
  setMode('in');render();
}
/* deletes everything stored for this learner, then the account itself.
   Call it right after reauthenticating: Firebase only deletes an account after a fresh sign-in. */
async function deleteAccount(){
  const u=ME;if(!u||!db)return;
  deleting=true;clearTimeout(cloudT);
  try{
    await forgetMe(u.uid);
    try{await forgetWants(u.uid)}catch(e){}
    try{await forgetAsks(u.uid)}catch(e){}
    try{await forgetJoined(u.uid)}catch(e){}
    try{await forgetFixed(u.uid)}catch(e){}   /* a missing vote, or rules not yet published, must not block deleting the account */
    try{await db.collection('dialects').doc(u.uid).delete()}catch(e){}
    await db.collection('progress').doc(u.uid).delete();
    await u.delete();
    try{localStorage.removeItem(KEY+':'+u.uid)}catch(e){}
  }finally{deleting=false}
}
function startAuth(){
  if(!auth)return;
    auth.getRedirectResult().catch(e=>{setMode('in');msg(errText(e),'err')});
    auth.onAuthStateChanged(u=>{
      const first=!authReady;authReady=true;
      if(!u&&first&&!ME){try{localStorage.removeItem(HKEY)}catch(e){}render();return}
      if(u){if(!ME||ME.uid!==u.uid)onUser(u)}
      else if(ME)onSignedOut();
    });
}

export {ME,authReady,cloudSave,isHolding,deleteAccount,myName,needAuth,startAuth,syncState,wasIn};
