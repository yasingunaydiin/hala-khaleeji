/* Learner progress: the saved state, merging two copies of it, and saving it. */
import {cloudSave} from '../account/session.js';
import {setVoice} from './audio.js';
import {dv} from './util.js';
import {dialPart,maxMap,recMerge,rvMerge,withDial} from './merge.js';
import {BASE,okDial} from '../data/dialects.js';
import {applyDialect} from '../data/variants.js';

const KEY='hala-khaleeji-v1',GOAL=30;
let LKEY=KEY;
/* goal: daily XP goal (0 = the default GOAL); sav: streak savers held; svd: "day:n" when savers last kept the streak;
   rv: loose threads to review (see review.js); vc: the voice chosen in the profile ("kw-m"…, '' = default), vct: when it was chosen;
   dial: the dialect being learned ('kw'…), dlt: when it was chosen;
   dl: progress in the other dialects, {ae:{done,tests,rv},…}.
   done, tests and rv at the top are the Kuwaiti progress, and also the progress of shared units in every dialect:
   that is where all progress was saved before dialects existed, so nobody's progress has to move. */
const blank=()=>({xp:0,streak:0,last:'',day:'',dx:0,done:{},hdr:'',lm:{},tests:{},goal:0,sav:1,svd:'',rv:{},vc:'',vct:0,dial:BASE,dlt:0,dl:{}});
let S=blank();
const readLocal=k=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&v.done?v:null}catch(e){return null}};
const merge=(a,b)=>{a=Object.assign(blank(),a||{});b=Object.assign(blank(),b||{});
  const o={done:maxMap(a.done,b.done)};
  o.xp=Math.max(+a.xp||0,+b.xp||0);
  const s=dv(a.last)>=dv(b.last)?a:b;o.last=s.last;o.streak=s.streak;o.sav=s.sav??1;o.svd=s.svd||'';o.goal=+s.goal||+a.goal||+b.goal||0;
  if(a.day===b.day){o.day=a.day;o.dx=Math.max(+a.dx||0,+b.dx||0)}else{const t=dv(a.day)>dv(b.day)?a:b;o.day=t.day;o.dx=t.dx}
  o.hdr=a.hdr||b.hdr||'';
  {const v=(+b.vct||0)>(+a.vct||0)?b:a;o.vc=v.vc||'';o.vct=+v.vct||0}
  {const v=(+b.dlt||0)>(+a.dlt||0)?b:a;o.dial=okDial(v.dial);o.dlt=+v.dlt||0}
  o.lm=maxMap(a.lm,b.lm);
  o.tests=maxMap(a.tests,b.tests);
  o.rv=rvMerge(a.rv,b.rv);
  o.dl={};for(const d of new Set([...Object.keys(a.dl||{}),...Object.keys(b.dl||{})]))o.dl[d]=recMerge((a.dl||{})[d],(b.dl||{})[d]);
  return o};
/* where a unit's progress is saved in the dialect being learned: done, tests and rv */
const rec=u=>{
  if(!S.dial||S.dial===BASE||(u&&u.shared)){S.done=S.done||{};S.tests=S.tests||{};S.rv=S.rv||{};return S}
  S.dl=S.dl||{};const r=S.dl[S.dial]=S.dl[S.dial]||{};r.done=r.done||{};r.tests=r.tests||{};r.rv=r.rv||{};return r};
const save=()=>{try{localStorage.setItem(LKEY,JSON.stringify(S))}catch(e){}cloudSave()};
/* once a dialect is chosen, the voice is always from its country (only man or woman is the learner's choice) */
const dialVoice=()=>{if(S.dlt){const sx=String(S.vc||'').split('-')[1]==='f'?'f':'m';S.vc=S.dial+'-'+sx}};
/* course lines that were rewritten: loose threads saved under the old words move to the new ones.
   Only the progress at the top (Kuwaiti and shared units); the other dialects show their own words for these lines */
const RENAMED={'ما في':'ماكو'};
/* the same for a dialect's own lines (src/data/dialects/<code>.js) that were rewritten: threads in dl.<code>.rv move along */
const RENAMED_DL={sa:{
  'واجد':'مرة','أنا واجد زين':'أنا مرة زين','واجد حلو':'مرة حلو','واجد غالي':'مرة غالي','قريب واجد':'قريب مرة','لا، قريب واجد':'لا، قريب مرة',
  'حر واجد!':'حر مرة!','الصيف هنا واجد حار':'الصيف هنا مرة حار','لا والله، أكله واجد حار':'لا والله، أكله مرة حار','في الصيف الظهر واجد حار':'في الصيف الظهر مرة حار',
  'شلونك؟':'كيفَك؟','شلونچ؟':'كيفِك؟','وانت شلونك؟':'وانت كيفك؟','شلون الأهل؟':'كيف الأهل؟','شلون كانت الطلعة؟':'كيف كانت الطلعة؟','شلونك الحين؟':'كيفك الحين؟'}};
const renameRv=(rv,map=RENAMED)=>{for(const k of Object.keys(rv||{})){const i=k.indexOf('~'),n=map[k.slice(i+1)];if(!n)continue;const nk=k.slice(0,i+1)+n;if(!rv[nk])rv[nk]=rv[k];delete rv[k]}};
const setS=v=>{S=v;S.dial=okDial(S.dial);S.dl=S.dl||{};renameRv(S.rv);for(const d in RENAMED_DL)if(S.dl[d])renameRv(S.dl[d].rv,RENAMED_DL[d]);dialVoice();setVoice(S.vc,!!S.dlt);applyDialect(S.dial)};
const setLKey=k=>{LKEY=k};

export {GOAL,KEY,LKEY,S,blank,dialPart,merge,withDial,readLocal,rec,save,setLKey,setS};
