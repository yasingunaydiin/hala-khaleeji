/* Unit tests and "Jump here?" tests: a mix of questions from every band in the units covered,
   with no new-word cards, no hints and no second tries. */
import {canHear} from '../core/audio.js';
import {sh} from '../core/util.js';
import {LBY,LET} from '../data/letters.js';
import {bandQs as allQs,qLisL,qName,qSound,qWord} from './questions.js';

const bandQs=st=>{
  if(st.k==='L'){const ls=st.rev?sh(LET).slice(0,8):[...st.L].map(c=>LBY[c]);return ls.flatMap(l=>[qName(l),qSound(l),qWord(l),...(canHear()?[qLisL(l)]:[])])}
  return allQs(st);
};
/* n questions spread evenly over the bands, then one matching round */
function buildTest(units,n){
  const bands=units.flatMap(u=>u.st),pools=bands.map(b=>sh(bandQs(b)));
  const out=[];let k=0;
  while(out.length<n&&pools.some(p=>p.length)){const p=pools[k++%pools.length];if(p.length)out.push(p.pop())}
  const qs=sh(out).map(q=>q.y==='mcq'?{...q,s:''}:q);
  const items=sh(bands.flatMap(b=>b.k==='L'?(b.rev?[]:[...b.L].map(c=>LBY[c])):b.six?[]:b.items.map(it=>({it,m:b.m}))));
  const seenL=new Set(),seenR=new Set(),pairs=[];
  for(const x of items){
    const pr=x.ar?[x.ar,x.nm]:[x.it.ar,x.it[x.m]];
    if(seenL.has(pr[0])||seenR.has(pr[1]))continue;
    seenL.add(pr[0]);seenR.add(pr[1]);pairs.push(pr);if(pairs.length===5)break;
  }
  if(pairs.length>=3)qs.push({y:'match',pairs});
  return qs;
}

export {buildTest};
