/* Home screen and phone app requests, for the admin's totals. One document per learner:
   asks/{uid} = {add, home, app, at}
     add:  what happened the last time they tapped Add: 'clicked', then 'accepted' or 'dismissed'
     home: true once they have opened Hala from their home screen
     app:  the phone apps they asked for on their profile, ['ios', 'android']
   Each learner writes only their own; only the admin reads them all (admin.js, firestore.rules).
   Taps made before signing in wait on the device and are saved at the next sign-in. */
import {db,firebase} from './firebase.js';

const PEND='hala-asks',SENT='hala-asks-home';
const adoc=uid=>db.collection('asks').doc(uid);
let UID='',MINE={uid:'',app:null};
const pending=()=>{try{return JSON.parse(localStorage.getItem(PEND))||{}}catch(e){return{}}};
const keep=o=>{try{Object.keys(o).length?localStorage.setItem(PEND,JSON.stringify(o)):localStorage.removeItem(PEND)}catch(e){}};
const put=(uid,f)=>adoc(uid).set(Object.assign({},f,{at:firebase.firestore.FieldValue.serverTimestamp()}),{merge:true});

/* save what is waiting on this device (called at sign-in, with '' at sign-out) */
async function flushAsks(uid){
  UID=uid||'';if(!UID)return;
  const p=pending();if(!Object.keys(p).length)return;
  await put(UID,p);keep({});
}
/* note a home screen event; saved now when signed in, otherwise at the next sign-in */
function noteAsk(f){keep(Object.assign(pending(),f));flushAsks(UID).catch(()=>{})}
/* opened from the home screen (checked at sign-in): saved once per learner on this device */
function noteHome(uid){
  if(!(navigator.standalone===true||matchMedia('(display-mode: standalone)').matches))return;
  let s=[];try{s=JSON.parse(localStorage.getItem(SENT))||[]}catch(e){}
  if(s.includes(uid))return;
  put(uid,{home:true}).then(()=>{s.push(uid);try{localStorage.setItem(SENT,JSON.stringify(s))}catch(e){}}).catch(()=>{});
}
/* the phone apps this learner asked for */
async function myApps(uid){
  if(MINE.uid===uid&&MINE.app)return MINE.app;
  const d=await adoc(uid).get();   /* throws if it can't be read: then nothing is saved over it */
  const app=new Set(d.exists?d.data().app||[]:[]);
  MINE={uid,app};return app;
}
async function setApp(uid,k,on){
  const app=new Set(await myApps(uid));on?app.add(k):app.delete(k);
  await put(uid,{app:[...app]});
  MINE={uid,app};return app;
}
const forgetAsks=uid=>{MINE={uid:'',app:null};UID='';return adoc(uid).delete()};

export {flushAsks,forgetAsks,myApps,noteAsk,noteHome,setApp};
