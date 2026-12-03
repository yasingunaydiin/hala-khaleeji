/* Who is signed in, loading their progress and saving it to the cloud. */
import {errText,msg,setMode} from './authView.js';
import {publish} from './circle.js';
import {auth,db,firebase} from './firebase.js';
import {KEY,LKEY,S,blank,merge,readLocal,save,setLKey,setS} from '../core/store.js';
import {render} from '../ui/router.js';

const GKEY='hala-guest';
let ME=null,syncState='',cloudT=0,authReady=false;
const HKEY='hala-was-in';
const wasIn=()=>{try{return localStorage.getItem(HKEY)==='1'}catch(e){return false}};
/* everyone signs in before learning; GKEY is only cleared, from the days when guests could skip it */
const needAuth=()=>!!auth&&!ME;
/* the name friends see: never part of the email */
const friendName=()=>((ME&&ME.displayName)||'Weaver').trim();
const myName=()=>((ME&&ME.displayName)||(ME&&ME.email||'').split('@')[0]||'Learner').trim();
const progDoc=()=>db.collection('progress').doc(ME.uid);
function cloudSave(){
  if(!db||!ME)return;
  clearTimeout(cloudT);syncState='saving';
  cloudT=setTimeout(async()=>{
    try{await progDoc().set({state:JSON.parse(JSON.stringify(S)),updatedAt:firebase.firestore.FieldValue.serverTimestamp()});syncState='saved'}
    catch(e){syncState='error'}
    /* the card friends in your circle see */
    try{if(ME)await publish(ME.uid,friendName(),S)}
    catch(e){}
  },700);
}
async function onUser(u){
  ME=u;setLKey(KEY+':'+u.uid);try{localStorage.setItem(HKEY,'1')}catch(e){}
  let st=merge(readLocal(LKEY),null);
  const guest=readLocal(KEY);
  if(guest){st=merge(st,guest)}
  try{
    const snap=await progDoc().get();
    if(snap.exists){const d=snap.data();if(d&&d.state)st=merge(st,d.state)}
    syncState='saved';
  }catch(e){syncState='error'}
  if(!ME||ME.uid!==u.uid)return;
  setS(st);
  if(guest){try{localStorage.removeItem(KEY)}catch(e){}}
  try{localStorage.removeItem(GKEY)}catch(e){}
  save();render();
}
function onSignedOut(){
  try{localStorage.removeItem(HKEY)}catch(e){}
  ME=null;setLKey(KEY);setS(Object.assign(blank(),readLocal(KEY)||{}));
  try{localStorage.removeItem(GKEY)}catch(e){}
  setMode('in');render();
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

export {ME,authReady,cloudSave,myName,needAuth,startAuth,syncState,wasIn};
