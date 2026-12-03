/* Builds the questions for a course lesson. */
import {CANSAY} from '../core/audio.js';
import {sh} from '../core/util.js';
import {LBY,LET} from '../data/letters.js';

const uniqOpts=(ans,pool,f)=>{const seen=new Set([f(ans).k]),o=[f(ans)];for(const x of sh(pool)){const v=f(x);if(!seen.has(v.k)&&o.length<4){seen.add(v.k);o.push(v)}}return sh(o)};
const oName=l=>({k:l.nm,a:l.nm,b:'“'+l.tr+'”'}),oLet=l=>({k:l.ar,a:l.ar,ar:1});
const qName=l=>({y:'mcq',p:'What is this letter called?',big:l.ar,say:l.ar,opts:uniqOpts(l,LET,oName),ans:l.nm,show:l.nm});
const qSound=l=>({y:'mcq',p:`Which letter makes the sound “${l.tr}”?`,s:l.hint,say:l.ar,opts:uniqOpts(l,LET,oLet),ans:l.ar,show:l.ar});
const qWord=l=>({y:'mcq',p:'Which letter does this word start with?',big:l.w,bw:1,s:`${l.wt}, ${l.we}`,say:l.w,opts:uniqOpts(l,LET,oLet),ans:l.ar,show:l.ar});
const qLisL=l=>({y:'mcq',p:'Tap the letter you hear',lis:l.ar,opts:uniqOpts(l,LET,oLet),ans:l.ar,show:l.ar});
const toks=s=>s.replace(/[?!.,؟]/g,'').split(/\s+/).filter(Boolean);
function vq(it,st){
  const m=st.m,pool=st.pool,long=it.ar.length>6;
  const oM=x=>({k:x[m],a:x[m]}),oA=x=>({k:x.ar,a:x.ar,ar:1,sm:x.ar.length>6});
  const q=[
    {y:'mcq',p:m==='tr'?'How do you read this?':'What does this mean?',big:it.ar,bw:1,ph:long,say:it.ar,opts:uniqOpts(it,pool,oM),ans:it[m],show:it[m]},
    {y:'mcq',p:m==='tr'?`Which one reads “${it.tr}”?`:`How do you say “${it.en}”?`,say:it.ar,opts:uniqOpts(it,pool,oA),ans:it.ar,show:it.ar}];
  if(CANSAY)q.push({y:'mcq',p:'Tap what you hear',lis:it.ar,opts:uniqOpts(it,pool,oA),ans:it.ar,show:it.ar});
  if(st.P&&toks(it.en).length>1){const t=toks(it.en),ex=sh([...new Set(pool.flatMap(x=>toks(x.en)))].filter(w=>!t.some(v=>v.toLowerCase()===w.toLowerCase()))).slice(0,3);
    q.push({y:'build',p:'Translate this sentence',big:it.ar,ph:1,s:it.tr,say:it.ar,bank:sh([...t,...ex]),ans:t,show:it.en})}
  if(st.P&&toks(it.ar).length>1){const t=toks(it.ar),ex=sh([...new Set(pool.flatMap(x=>toks(x.ar)))].filter(w=>!t.includes(w))).slice(0,3);
    q.push({y:'build',ar:1,p:`Write “${it.en}” in Arabic`,s:'Hint: '+it.tr,say:it.ar,bank:sh([...t,...ex]),ans:t,show:it.ar})}
  return q;
}
function buildLesson(st,pr){
  const isL=st.k==='L',out=[];let rest=[];
  const qf=isL?l=>[qName(l),qSound(l),qWord(l),...(CANSAY?[qLisL(l)]:[])]:it=>vq(it,st);
  if(st.rev){const ls=sh(LET);return[...ls.slice(0,12).map(l=>sh(qf(l))[0]),{y:'match',pairs:ls.slice(12,17).map(l=>[l.ar,l.nm])}]}
  const items=isL?[...st.L].map(c=>LBY[c]):sh(st.items).slice(0,6);
  const firstUse=isL?items:st.items.slice(0,6);
  for(let i=0;i<firstUse.length;i+=2){
    const ch=firstUse.slice(i,i+2);
    if(!pr)ch.forEach(it=>out.push({y:'intro',it,isL}));
    ch.forEach(it=>{const qq=sh(qf(it));out.push(qq[0]);rest.push(...qq.slice(1))});
  }
  if(st.P)rest=[...rest.filter(q=>q.y==='build'),...rest.filter(q=>q.y!=='build')];
  else rest=sh(rest);
  out.push(...sh(rest.slice(0,pr?9:7)));
  const mp=sh(isL?items:st.items).slice(0,5);
  out.push({y:'match',pairs:mp.map(x=>isL?[x.ar,x.nm]:[x.ar,x[st.m]])});
  return out;
}

export {buildLesson,oName,qLisL,qName,qSound,qWord,toks,vq};
