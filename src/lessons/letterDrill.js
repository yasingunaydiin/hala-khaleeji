/* Letter practice: one letter against its look-alikes, harder at each of 5 levels. */
import {canHear} from '../core/audio.js';
import {sh} from '../core/util.js';
import {LBY,LET,NJ,forms} from '../data/letters.js';
import {FLAT} from '../data/units.js';
import {oName} from './questions.js';

const FAM=['بتثني','جحخ','دذ','رز','سش','صض','طظ','عغ','فق','كل','هم','وي'];
const kin=c=>[...new Set(FAM.filter(g=>g.includes(c)).join(''))].filter(x=>x!==c&&LBY[x]);
const four=(c,n=4)=>{const k=sh(kin(c)),r=sh(LET.map(l=>l.ar).filter(x=>x!==c&&!k.includes(x)));return sh([c,...[...k,...r].slice(0,n-1)])};
const hasL=(w,c)=>c==='ا'?/[اأإآ]/.test(w):w.includes(c);
const VOC=()=>[...new Set([...LET.map(l=>l.w),...FLAT.flatMap(s=>(s.items||[]).map(i=>i.ar))])].filter(w=>!/\s/.test(w)&&w.length>2&&!/[ً-ْ؟?!.]/.test(w));
const POS=['alone','start','middle','end'];
/* level 1-5: what changes as a letter gets harder */
const LVL=[
  {nm:'Meet it',  opts:3,lives:5,hints:1,intro:1},
  {nm:'Shapes',   opts:4,lives:5,hints:1,intro:0},
  {nm:'Look-alikes',opts:4,lives:4,hints:0,intro:0},
  {nm:'Words',    opts:4,lives:4,hints:0,intro:0},
  {nm:'Mastery',  opts:4,lives:3,hints:0,intro:0}];
function drillQs(c,lv=0){
  const l=LBY[c],F=forms(c),nj=NJ.includes(c),C=LVL[Math.min(lv,4)],N=C.opts,H=x=>C.hints?x:'';
  const letOpts=()=>four(c,N).map(x=>({k:x,a:x,ar:1,mute:1}));
  const formQ=i=>({y:'mcq',p:`Which is ${l.nm} at the ${POS[i]} of a word?`,s:nj&&i===1&&lv<3?`${l.nm} never joins the letter after it, so it keeps its full shape.`:'',say:c,opts:four(c,N).map(x=>({k:x,a:forms(x)[i][1],ar:1,mute:1})),ans:c,show:F[i][1]});
  const whichQ=i=>({y:'mcq',p:'Which letter is this?',s:H(`It is written the way it looks in the ${POS[i]} of a word.`),big:F[i][1],say:c,opts:four(c,N).map(x=>oName(LBY[x])),ans:l.nm,show:l.nm});
  const VW=VOC(),yes=sh(VW.filter(w=>hasL(w,c))),no=VW.filter(w=>!hasL(w,c));
  /* harder levels pick wrong words that contain look-alike letters */
  const k=kin(c),noK=sh(no.filter(w=>k.some(x=>w.includes(x)))),noR=sh(no.filter(w=>!k.some(x=>w.includes(x))));
  const bad=n=>{const src=lv>=3?[...noK,...noR]:[...noR,...noK];const o=[...new Set(src)].filter(w=>!used.has(w)).slice(0,n);o.forEach(w=>used.add(w));return o},used=new Set();
  const hasQ=w=>({y:'mcq',p:`Which word has ${l.nm} in it?`,s:H('Look at the start, the middle and the end.'),say:w,opts:sh([w,...bad(N-1)]).map(x=>({k:x,a:x,ar:1})),ans:w,show:w});
  const startW=(lv>=3?[...sh(LET.filter(x=>k.includes(x.ar))),...sh(LET.filter(x=>x.ar!==c&&!k.includes(x.ar)))]:sh(LET.filter(x=>x.ar!==c))).slice(0,N-1);
  const find=(p,t)=>({y:'mcq',p,s:H(t),say:c,opts:letOpts(),ans:c,show:c});
  const lis=()=>({y:'mcq',p:'Tap the letter you hear',lis:c,opts:letOpts(),ans:c,show:c});
  const name=()=>({y:'mcq',p:'What is this letter called?',big:c,say:c,opts:four(c,N).map(x=>oName(LBY[x])),ans:l.nm,show:l.nm});
  const startQ=()=>({y:'mcq',p:`Which word starts with ${l.nm}?`,s:H(`${l.wt} means ${l.we}.`),say:l.w,opts:sh([l.w,...startW.map(x=>x.w)]).map(x=>({k:x,a:x,ar:1})),ans:l.w,show:l.w});
  const fin=[nj?3:1,...(nj?[]:[2,3])];          /* the shapes this letter has besides "alone" */
  let mid=[];
  mid.push(find(`Find ${l.nm}`,'Look closely at the dots and the shape.'),name());
  if(canHear())mid.push(lis());
  mid.push(formQ(fin[0]));
  if(lv>=1)fin.slice(1).forEach(i=>mid.push(formQ(i)));
  mid.push(whichQ(nj?3:2));
  if(lv>=2)mid.push(whichQ(nj?0:1));
  if(lv>=3&&!nj)mid.push(whichQ(3));
  mid.push(startQ());
  const nh=lv>=3?3:2;for(let i=0;i<nh;i++)if(yes[i])mid.push(hasQ(yes[i]));
  mid.push(find(`Find ${l.nm} again`,'Same letter, new neighbours.'));
  if(canHear()){mid.push(lis());if(lv>=2)mid.push(lis())}
  if(lv>=4){mid.push(name());if(yes[3])mid.push(hasQ(yes[3]))}
  /* from level 3 the order is mixed, so you cannot predict what comes next */
  if(lv>=2)mid=sh(mid);
  const qs=[];
  if(C.intro)qs.push({y:'intro',it:l,isL:true});
  qs.push(...mid);
  qs.push({y:'match',sayL:c,pairs:(nj?[F[0],F[3]]:F).map(([n,f])=>[f,n])});
  return qs;
}

export {LVL,drillQs};
