/* Builds the questions for a course lesson. */
import {canHear} from '../core/audio.js';
import {sh} from '../core/util.js';
import {LBY,LET,sndLabel} from '../data/letters.js';
import {exOf} from '../data/explain.js';
import {msaOf} from '../data/msa.js';

const uniqOpts=(ans,pool,f)=>{const seen=new Set([f(ans).k]),o=[f(ans)];for(const x of sh(pool)){const v=f(x);if(!seen.has(v.k)&&o.length<4){seen.add(v.k);o.push(v)}}return sh(o)};
const oName=l=>({k:l.nm,a:l.nm,b:sndLabel(l)}),oLet=l=>({k:l.ar,a:l.ar,ar:1});
const qName=l=>({y:'mcq',p:'What is this letter called?',big:l.ar,say:l.ar,opts:uniqOpts(l,LET,oName),ans:l.nm,show:l.nm});
const qSound=l=>({y:'mcq',p:`Which letter makes the sound ${sndLabel(l)}?`,s:l.hint,say:l.ar,opts:uniqOpts(l,LET,oLet),ans:l.ar,show:l.ar});
const qWord=l=>({y:'mcq',p:'Which letter does this word start with?',big:l.w,bw:1,s:`${l.wt}, ${l.we}`,say:l.w,opts:uniqOpts(l,LET,oLet),ans:l.ar,show:l.ar});
const qLisL=l=>({y:'mcq',p:'Tap the letter you hear',lis:l.ar,opts:uniqOpts(l,LET,oLet),ans:l.ar,show:l.ar});
const toks=s=>s.replace(/[?!.,؟،]/g,'').split(/\s+/).filter(Boolean);
function vq(it,st){
  const m=st.m,pool=st.pool,long=it.ar.length>6;
  const oM=x=>({k:x[m],a:x[m],s:x.ar}),oA=x=>({k:x.ar,a:x.ar,ar:1,sm:x.ar.length>6});
  const q=[
    {y:'mcq',p:m==='tr'?'How do you read this?':'What does this mean?',big:it.ar,bw:1,ph:long,say:it.ar,opts:uniqOpts(it,pool,oM),ans:it[m],show:it[m]},
    {y:'mcq',p:m==='tr'?`Which one reads “${it.tr}”?`:`How do you say “${it.en}”?`,say:it.ar,opts:uniqOpts(it,pool,oA),ans:it.ar,show:it.ar}];
  if(canHear())q.push({y:'mcq',p:'Tap what you hear',lis:it.ar,opts:uniqOpts(it,pool,oA),ans:it.ar,show:it.ar});
  if(st.P&&toks(it.en).length>1){const t=toks(it.en),ex=sh([...new Set(pool.flatMap(x=>toks(x.en)))].filter(w=>!t.some(v=>v.toLowerCase()===w.toLowerCase()))).slice(0,3);
    q.push({y:'build',p:'Translate this sentence',big:it.ar,hint:'part',ph:1,s:it.tr,say:it.ar,bank:sh([...t,...ex]),ans:t,show:it.en})}
  if(st.P&&toks(it.ar).length>1){const t=toks(it.ar),ex=sh([...new Set(pool.flatMap(x=>toks(x.ar)))].filter(w=>!t.includes(w))).slice(0,3);
    q.push({y:'build',ar:1,p:`Write “${it.en}” in Arabic`,s:'Hint: '+it.tr,say:it.ar,bank:sh([...t,...ex]),ans:t,show:it.ar})}
  const ms=st.u&&st.u.shared?null:msaOf(it);
  q.forEach(x=>{x.rk=st.id+'~'+it.ar;if(ms)x.msa=ms});
  if(it.c){q[0].loc=it.c;q[0].rg=it.rg}   /* only where the word itself is shown, so the label never hints at an answer */
  return q;
}
/* "Choose your reply": someone says something, you pick the right answer */
const chatQs=st=>(st.chat||[]).map(c=>({y:'mcq',p:'Choose your reply',ctx:[c.them],say:c.you.ar,
  opts:uniqOpts(c,st.chat,x=>({k:x.you.ar,a:x.you.ar,ar:1,sm:x.you.ar.length>6,b:x.you.tr})),ans:c.you.ar,show:c.you.ar}));
/* "What would you say?": a situation, answered with one of the band's words */
const askQs=st=>(st.ask||[]).map(a=>{const it=st.items.find(x=>x.ar===a.ans);if(!it)throw new Error(`${st.n}: "${a.ans}" is not one of the band's items`);
  return{y:'mcq',rk:st.id+'~'+a.ans,msa:msaOf(it)||undefined,p:a.p,say:a.ans,opts:uniqOpts(it,st.items,x=>({k:x.ar,a:x.ar,ar:1,sm:x.ar.length>6,b:x.tr})),ans:a.ans,show:a.ans}});
/* questions about a reading passage, a conversation (talk) or a typed message, with English answers */
const readQs=st=>(st.qs||[]).map(x=>({y:'mcq',p:x.p,big:x.msg||'',lat:!!x.msg,pass:st.read,talk:st.talk&&{lines:st.talk,who:st.who},opts:sh([x.ans,...x.wrong].map(t=>({k:t,a:t}))),ans:x.ans,show:x.ans}));
/* fill the gap: pick the word (often a verb form) that completes the sentence; the whole sentence is spoken after */
const gapHtml=s=>s.replace('___','<span class="gap" aria-label="blank">\u2003\u2003</span>');
const fillQs=st=>(st.fill||[]).map(f=>({y:'mcq',p:'Fill the gap',big:gapHtml(f.s),hint:1,bw:1,ph:1,s:`“${f.en}”`,say:f.full,
  opts:sh([f.ans,...f.wrong].map(a=>({k:a,a,ar:1,sm:a.length>6}))),ans:f.ans,show:f.full}));
/* WhatsApp Arabic: the same word in Arabic script and typed in Latin letters (it.az) */
function azQs(it,st){
  const pool=st.pool,oZ=x=>({k:x.az,a:x.az});
  const q=[
    {y:'mcq',p:'What does this message say?',big:it.az,lat:1,opts:uniqOpts(it,pool,x=>({k:x.en,a:x.en})),ans:it.en,show:it.en},
    {y:'mcq',p:'Which Arabic matches this message?',big:it.az,lat:1,say:it.ar,opts:uniqOpts(it,pool,x=>({k:x.ar,a:x.ar,ar:1,sm:x.ar.length>6})),ans:it.ar,show:it.ar},
    {y:'mcq',p:'How would you type this in a message?',big:it.ar,bw:1,ph:it.ar.length>6,say:it.ar,opts:uniqOpts(it,pool,oZ),ans:it.az,show:it.az}];
  if(canHear())q.push({y:'mcq',p:'Which message says what you hear?',lis:it.ar,opts:uniqOpts(it,pool,oZ),ans:it.az,show:it.az});
  q.forEach(x=>{x.rk=st.id+'~'+it.ar});
  return q;
}
/* one word, six countries */
const GULF=['kw','bh','qa','ae','om','sa'];
const CN={kw:'Kuwait',bh:'Bahrain',qa:'Qatar',ae:'the UAE',om:'Oman',sa:'Saudi Arabia'};
function sixQs(st,c){
  const other=st.six.filter(x=>x!==c).flatMap(x=>Object.values(x.forms)),own=Object.values(c.forms),fo=f=>({k:f.ar,a:f.ar,ar:1,sm:f.ar.length>6,b:f.tr});
  const pickOpts=ans=>{const seen=new Set([ans.ar]),o=[fo(ans)];for(const f of [...sh(own),...sh(other)])if(!seen.has(f.ar)&&o.length<4){seen.add(f.ar);o.push(fo(f))}return sh(o)};
  const how=GULF.map(k=>({y:'mcq',p:`How do people in ${CN[k]} say “${c.en}”?`,say:c.forms[k].ar,opts:pickOpts(c.forms[k]),ans:c.forms[k].ar,show:c.forms[k].ar}));
  const where=GULF.filter(k=>GULF.filter(j=>c.forms[j].ar===c.forms[k].ar).length===1).map(k=>{
    const f=c.forms[k],others=sh(GULF.filter(j=>c.forms[j].ar!==f.ar)).slice(0,3);
    return{y:'mcq',p:`Where would you hear this for “${c.en}”?`,big:f.ar,bw:1,say:f.ar,opts:sh([k,...others].map(j=>({k:CN[j],a:CN[j]}))),ans:CN[k],show:CN[k]}});
  return{how,where};
}
const sixPairs=st=>{const seen=new Set(),out=[];for(const it of sh(st.items))if(it.cs.length===1&&!seen.has(it.cs[0])){seen.add(it.cs[0]);out.push([it.ar,CN[it.cs[0]]])}return out.slice(0,5)};
/* every question a band can ask (used by lessons and by unit tests) */
function bandQs(st){
  if(st.six)return st.six.flatMap(c=>{const{how,where}=sixQs(st,c);return[...how,...where]});
  return[...st.items.flatMap(it=>st.m==='az'?azQs(it,st):vq(it,st)),...chatQs(st),...askQs(st),...readQs(st),...fillQs(st)];
}
/* every lesson starts with its explanation, practice too, so it can be read again */
function buildLesson(st,pr){const q=lessonQs(st,pr),e=exOf(st);return e?[{y:'intro',ex:e},...q]:q}
function lessonQs(st,pr){
  const isL=st.k==='L',out=[];let rest=[];
  if(st.six){
    for(const c of sh(st.six)){const{how,where}=sixQs(st,c);if(!pr)out.push({y:'intro',six:c});out.push(...sh([...sh(how).slice(0,2),...sh(where).slice(0,2)]))}
    out.push({y:'match',pairs:sixPairs(st)});
    return out;
  }
  const qf=isL?l=>[qName(l),qSound(l),qWord(l),...(canHear()?[qLisL(l)]:[])]:it=>st.m==='az'?azQs(it,st):vq(it,st);
  if(st.rev){const ls=sh(LET);return[...ls.slice(0,12).map(l=>sh(qf(l))[0]),{y:'match',pairs:ls.slice(12,17).map(l=>[l.ar,l.nm])}]}
  /* a reading band starts with the passage and the questions about it; a listening band with the conversation */
  if(st.read){out.push({y:'intro',pass:st.read,title:st.n},...readQs(st))}
  if(st.talk){out.push({y:'intro',talk:{lines:st.talk,who:st.who},title:st.n},...readQs(st))}
  const items=isL?[...st.L].map(c=>LBY[c]):sh(st.items).slice(0,6);
  const firstUse=isL?items:st.items.slice(0,6);
  for(let i=0;i<firstUse.length;i+=2){
    const ch=firstUse.slice(i,i+2);
    if(!pr)ch.forEach(it=>out.push({y:'intro',it,isL}));
    ch.forEach(it=>{const qq=sh(qf(it));out.push(qq[0]);rest.push(...qq.slice(1))});
  }
  if(st.P)rest=[...rest.filter(q=>q.y==='build'),...rest.filter(q=>q.y!=='build')];
  else rest=sh(rest);
  const ex=isL?[]:[...sh([...chatQs(st),...askQs(st)]).slice(0,4),...sh(fillQs(st)).slice(0,4),...(st.read||st.talk?[]:readQs(st))];
  out.push(...sh([...ex,...rest.slice(0,Math.max(3,(pr?9:7)+2-ex.length))]));
  const mp=sh(isL?items:st.items).slice(0,5);
  out.push({y:'match',pairs:mp.map(x=>isL?[x.ar,x.nm]:[x.ar,x[st.m]])});
  return out;
}

export {CN,GULF,azQs,bandQs,buildLesson,oName,qLisL,qName,qSound,qWord,toks,vq};
