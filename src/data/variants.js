/* Each dialect's own words (src/data/dialects/<code>.js), swapped into the course while a learner learns that dialect.
   The course files stay as written; a dialect file lists only the lines that differ, keyed by the line as the course has it.
   applyDialect(d) changes the course in place (the same objects lessons, tests, cards and the Words tab already use),
   and puts every line back first, so switching dialect back and forth is exact. A line a dialect hasn't got yet stays as written.
   Not touched: shared units (the same in every dialect), country side trips (mot), "six countries" bands and WhatsApp Arabic. */
import {FLAT} from './units.js';
import {BASE} from './dialects.js';
import {textCountries} from './voices.js';
import {BH} from './dialects/bh.js';
import {QA} from './dialects/qa.js';
import {AE} from './dialects/ae.js';
import {OM} from './dialects/om.js';
import {SA} from './dialects/sa.js';

const VARS={bh:BH,qa:QA,ae:AE,om:OM,sa:SA};
const scoped=FLAT.filter(s=>!s.u.shared&&!s.mot&&!s.six&&s.m!=='az');

/* each word remembers the course's own Arabic (o), so its MSA can be found in every dialect (src/data/msa.js) */
scoped.forEach(st=>(st.items||[]).forEach(it=>{it.o=it.ar}));
/* the course as written, kept once, before any dialect is applied */
const keep=o=>Object.assign({},o);
const ORIG=new Map();
scoped.forEach(st=>ORIG.set(st,{
  who:st.who,g:st.g,
  items:(st.items||[]).map(keep),
  chat:(st.chat||[]).map(c=>({them:keep(c.them),you:keep(c.you)})),
  talk:(st.talk||[]).map(keep),
  read:(st.read||[]).map(r=>[...r]),
  fill:(st.fill||[]).map(f=>({...f,wrong:[...f.wrong]})),
  ask:(st.ask||[]).map(keep),
  qs:(st.qs||[]).map(q=>({...q,wrong:[...q.wrong]})),
}));
/* audio: which countries' voices record each line. The course as written, plus every dialect's own lines in that dialect's voices */
const TC=textCountries(FLAT);
{const base=new Set();FLAT.forEach(s=>{(s.items||[]).forEach(i=>base.add(i.ar));(s.talk||[]).forEach(t=>base.add(t.ar));(s.chat||[]).forEach(c=>{base.add(c.them.ar);base.add(c.you.ar)});(s.read||[]).forEach(r=>base.add(r[0]));(s.fill||[]).forEach(f=>base.add(f.full))});
  for(const[d,m]of Object.entries(VARS))for(const v of m.values()){const t=v.full||v.ar;if(base.has(t))continue;const o=TC.get(t)||[];if(!o.includes(d))o.push(d);TC.set(t,o)}}

let CUR=BASE;
function applyDialect(d){
  d=VARS[d]?d:BASE;if(d===CUR)return;CUR=d;
  const m=VARS[d]||new Map(),swap=(o,ar)=>{const v=m.get(ar);if(v&&!v.full){o.ar=v.ar;if(v.tr)o.tr=v.tr;return true}return false};
  const tx=t=>{const v=m.get(t);return v&&!v.full?v.ar:t};
  scoped.forEach(st=>{
    const O=ORIG.get(st);
    (st.items||[]).forEach((it,i)=>{Object.assign(it,O.items[i]);if(swap(it,it.ar)){it.c='';it.rg='';const v=m.get(O.items[i].ar);if(v.note!=null)it.note=v.note}});
    (st.chat||[]).forEach((c,i)=>{Object.assign(c.them,O.chat[i].them);Object.assign(c.you,O.chat[i].you);swap(c.them,c.them.ar);swap(c.you,c.you.ar)});
    (st.talk||[]).forEach((t,i)=>{Object.assign(t,O.talk[i]);swap(t,t.ar)});
    (st.read||[]).forEach((r,i)=>{const o=O.read[i];r[0]=o[0];r[1]=o[1];r[2]=o[2];const v=m.get(o[0]);if(v&&!v.full){r[0]=v.ar;if(v.tr)r[1]=v.tr}});
    (st.fill||[]).forEach((f,i)=>{const o=O.fill[i];Object.assign(f,o,{wrong:[...o.wrong]});const v=m.get(o.full);if(v&&v.full){f.s=v.s;f.ans=v.ans;f.wrong=[...v.wrong];f.full=v.full;if(v.tr)f.tr=v.tr}});
    (st.ask||[]).forEach((a,i)=>{Object.assign(a,O.ask[i]);a.ans=tx(a.ans)});
    (st.qs||[]).forEach((q,i)=>{const o=O.qs[i];q.ans=tx(o.ans);q.wrong=o.wrong.map(tx);q.msg=o.msg&&tx(o.msg);q.p=o.p});
    if(O.g)st.g=tx(O.g);   /* the band's little sign on the Learn page */
    /* conversations are read by the dialect's own voices, keeping each speaker man or woman */
    st.who=O.who&&d!==BASE?O.who.split(',').map(v=>d+'-'+v.split('-')[1]).join(','):O.who;
  });
}
const curDialect=()=>CUR;

export {TC,VARS,applyDialect,curDialect,scoped};
