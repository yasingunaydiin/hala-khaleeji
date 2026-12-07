/* Loose threads: words you got wrong come back after a few days to be re-woven.
   Each one is saved as "bandId~arabic" with its step (s) and the day it is due (d).
   Miss it: back in 2 days. Get it right: 5 days, then 12, then it is woven back in for good. */
import {BASE} from '../data/dialects.js';
import {S,rec} from './store.js';
import {dayPlus,dv,today} from './util.js';
import {FLAT} from '../data/units.js';

const GAP=[2,5,12];
/* the band and word a key points to (null if the course has changed since) */
const findRv=k=>{const i=k.indexOf('~'),st=FLAT.find(s=>s.id===k.slice(0,i)),it=st&&st.items&&st.items.find(x=>x.ar===k.slice(i+1));return it?{st,it}:null};
/* each thread is kept with its band's progress, in the dialect being learned (see rec in store.js) */
const bandOf=k=>FLAT.find(s=>s.id===k.slice(0,k.indexOf('~')));
const rvOf=k=>{const st=bandOf(k);return rec(st&&st.u).rv};
const miss=k=>{rvOf(k)[k]={s:0,d:dayPlus(GAP[0])}};
const rewoven=k=>{const m=rvOf(k),r=m[k];if(!r)return;if(r.s+1>=GAP.length)delete m[k];else m[k]={s:r.s+1,d:dayPlus(GAP[r.s+1])}};
/* every thread in the dialect being learned: its own, plus those of shared units */
const allRv=()=>{if(!S.dial||S.dial===BASE)return S.rv||{};
  const o={};for(const k in S.rv||{}){const st=bandOf(k);if(st&&st.u.shared)o[k]=S.rv[k]}return Object.assign(o,rec(null).rv)};
const looseKeys=()=>Object.keys(allRv()).filter(findRv);
const dueKeys=()=>{const m=allRv();return Object.keys(m).filter(findRv).filter(k=>dv(m[k].d)<=dv(today())).sort((a,b)=>dv(m[a].d)-dv(m[b].d))};

export {dueKeys,findRv,looseKeys,miss,rewoven};
