/* Merging two copies of saved progress, the parts shared by the app (store.js) and the tools (stats). No other imports, so Node can load it. */
import {dv} from './util.js';
import {BASE,okDial} from '../data/dialects.js';

/* best of two copies: the most diamonds per band, the best test score, every loose thread */
const maxMap=(a,b)=>{const o={...(a||{})};for(const k in b||{})o[k]=Math.max(+o[k]||0,+b[k]||0);return o};
/* loose threads: keep every one; if both copies have it, the one further from being re-woven */
const rvMerge=(a,b)=>{const o={...(a||{})};for(const k in b||{}){const x=o[k],y=b[k];o[k]=!x||y.s<x.s||(y.s===x.s&&dv(y.d)<dv(x.d))?y:x}return o};
const recMerge=(a,b)=>({done:maxMap(a&&a.done,b&&b.done),tests:maxMap(a&&a.tests,b&&b.tests),rv:rvMerge(a&&a.rv,b&&b.rv)});
/* a blank saved state (the fields are explained in store.js) */
const blank=()=>({xp:0,streak:0,last:'',day:'',dx:0,done:{},hdr:'',lm:{},tests:{},goal:0,sav:1,svd:'',rv:{},vc:'',vct:0,dial:BASE,dlt:0,dl:{}});
/* two copies of the whole saved state, merged: the phone apps must do exactly the same (tools/sync-cases.js) */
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
/* a copy of the dialect fields only (dialects/{uid} in the cloud, see session.js), and adding one back into a state */
const dialPart=st=>({dial:st.dial,dlt:+st.dlt||0,dl:st.dl||{}});
const withDial=(st,p)=>{if(!p)return st;const o={...st},b=(+p.dlt||0)>(+st.dlt||0);if(b){o.dial=okDial(p.dial);o.dlt=+p.dlt}
  o.dl={...(st.dl||{})};for(const d in p.dl||{})o.dl[d]=recMerge(o.dl[d],p.dl[d]);return o};

export {blank,dialPart,maxMap,merge,recMerge,rvMerge,withDial};
