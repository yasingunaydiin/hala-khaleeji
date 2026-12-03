/* Loose threads: words you got wrong come back after a few days to be re-woven.
   Each one is saved as "bandId~arabic" with its step (s) and the day it is due (d).
   Miss it: back in 2 days. Get it right: 5 days, then 12, then it is woven back in for good. */
import {S} from './store.js';
import {dayPlus,dv,today} from './util.js';
import {FLAT} from '../data/units.js';

const GAP=[2,5,12];
const miss=k=>{S.rv=S.rv||{};S.rv[k]={s:0,d:dayPlus(GAP[0])}};
const rewoven=k=>{const r=(S.rv||{})[k];if(!r)return;if(r.s+1>=GAP.length)delete S.rv[k];else S.rv[k]={s:r.s+1,d:dayPlus(GAP[r.s+1])}};
/* the band and word a key points to (null if the course has changed since) */
const findRv=k=>{const i=k.indexOf('~'),st=FLAT.find(s=>s.id===k.slice(0,i)),it=st&&st.items&&st.items.find(x=>x.ar===k.slice(i+1));return it?{st,it}:null};
const looseKeys=()=>Object.keys(S.rv||{}).filter(findRv);
const dueKeys=()=>looseKeys().filter(k=>dv(S.rv[k].d)<=dv(today())).sort((a,b)=>dv(S.rv[a].d)-dv(S.rv[b].d));

export {dueKeys,findRv,looseKeys,miss,rewoven};
