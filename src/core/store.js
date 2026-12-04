/* Learner progress: the saved state, merging two copies of it, and saving it. */
import {cloudSave} from '../account/session.js';
import {setVoice} from './audio.js';
import {dv} from './util.js';

let S={xp:0,streak:0,last:'',day:'',dx:0,done:{},hdr:'',lm:{},tests:{},goal:0,sav:1,svd:'',rv:{},vc:'',vct:0};
const KEY='hala-khaleeji-v1',GOAL=30;
let LKEY=KEY;
/* goal: daily XP goal (0 = the default GOAL); sav: streak savers held; svd: "day:n" when savers last kept the streak;
   rv: loose threads to review (see review.js); vc: the voice chosen in the profile ("kw-m"…, '' = default), vct: when it was chosen */
const blank=()=>({xp:0,streak:0,last:'',day:'',dx:0,done:{},hdr:'',lm:{},tests:{},goal:0,sav:1,svd:'',rv:{},vc:'',vct:0});
const readLocal=k=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&v.done?v:null}catch(e){return null}};
const merge=(a,b)=>{a=Object.assign(blank(),a||{});b=Object.assign(blank(),b||{});
  const o={done:{...a.done}};for(const k in b.done)o.done[k]=Math.max(o.done[k]||0,+b.done[k]||0);
  o.xp=Math.max(+a.xp||0,+b.xp||0);
  const s=dv(a.last)>=dv(b.last)?a:b;o.last=s.last;o.streak=s.streak;o.sav=s.sav??1;o.svd=s.svd||'';o.goal=+s.goal||+a.goal||+b.goal||0;
  if(a.day===b.day){o.day=a.day;o.dx=Math.max(+a.dx||0,+b.dx||0)}else{const t=dv(a.day)>dv(b.day)?a:b;o.day=t.day;o.dx=t.dx}
  o.hdr=a.hdr||b.hdr||'';
  {const v=(+b.vct||0)>(+a.vct||0)?b:a;o.vc=v.vc||'';o.vct=+v.vct||0}
  o.lm={...(a.lm||{})};for(const k in b.lm||{})o.lm[k]=Math.max(+o.lm[k]||0,+b.lm[k]||0);
  o.tests={...(a.tests||{})};for(const k in b.tests||{})o.tests[k]=Math.max(+o.tests[k]||0,+b.tests[k]||0);
  /* loose threads: keep every one; if both copies have it, the one further from being re-woven */
  o.rv={...(a.rv||{})};for(const k in b.rv||{}){const x=o.rv[k],y=b.rv[k];o.rv[k]=!x||y.s<x.s||(y.s===x.s&&dv(y.d)<dv(x.d))?y:x}
  return o};
const save=()=>{try{localStorage.setItem(LKEY,JSON.stringify(S))}catch(e){}cloudSave()};
const setS=v=>{S=v;setVoice(S.vc)};
const setLKey=k=>{LKEY=k};

export {GOAL,KEY,LKEY,S,blank,merge,readLocal,save,setLKey,setS};
