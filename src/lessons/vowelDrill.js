/* Short vowel practice, harder at each of 5 levels. */
import {canHear} from '../core/audio.js';
import {sh} from '../core/util.js';
import {HAR,HBY,HC,HW} from '../data/harakat.js';
import {LBY} from '../data/letters.js';
import {LVL} from './letterDrill.js';

const syl=(c,v)=>c[0]+HBY[v].mk;const sylT=(c,v)=>c[1]+HBY[v].tr;
const vary=t=>{const o=new Set(),VS='aiu';for(let i=0;i<t.length;i++)if(VS.includes(t[i]))for(const v of VS)if(v!==t[i])o.add(t.slice(0,i)+v+t.slice(i+1));
  for(let i=0;i<t.length;i++)for(let j=i+1;j<t.length;j++)if(VS.includes(t[i])&&VS.includes(t[j]))for(const a of VS)for(const b of VS)o.add(t.slice(0,i)+a+t.slice(i+1,j)+b+t.slice(j+1));o.delete(t);return sh([...o])};
function vowelQs(lv=0){
  const C=LVL[Math.min(lv,4)],H=x=>C.hints?x:'',VS=HAR.map(v=>v.k),qs=[];
  const cons=()=>sh(HC)[0];
  const vopts=(c,v)=>{/* 3 vowels on one consonant; at level 5 a look-alike consonant joins in */
    const o=VS.map(x=>[c,x]);if(C.opts>3&&lv>=4){const d=sh(HC.filter(x=>x!==c))[0];o.push([d,v])}return sh(o)};
  const soundQ=()=>{const c=cons(),v=sh(VS)[0];return{y:'mcq',p:'How do you read this?',s:H(`Look for the small mark above or below ${LBY[c[0]].nm}.`),big:syl(c,v),say:syl(c,v),opts:vopts(c,v).map(([cc,x])=>({k:sylT(cc,x),a:sylT(cc,x),s:syl(cc,x)})),ans:sylT(c,v),show:sylT(c,v)}};
  const pickQ=()=>{const c=cons(),v=sh(VS)[0];return{y:'mcq',p:`Which one reads “${sylT(c,v)}”?`,s:'',say:syl(c,v),opts:vopts(c,v).map(([cc,x])=>({k:syl(cc,x),a:syl(cc,x),ar:1,mute:1,xl:1})),ans:syl(c,v),show:syl(c,v)}};
  const lisQ=()=>{const c=cons(),v=sh(VS)[0];return{y:'mcq',p:'Tap what you hear',lis:syl(c,v),opts:vopts(c,v).map(([cc,x])=>({k:syl(cc,x),a:syl(cc,x),ar:1,mute:1,xl:1})),ans:syl(c,v),show:syl(c,v)}};
  const nameQ=()=>{const c=cons(),v=sh(VS)[0];return{y:'mcq',p:'What is this mark called?',s:H('Above or below? Dash or curl?'),big:syl(c,v),say:syl(c,v),opts:sh(HAR).map(x=>({k:x.nm,a:x.nm,b:'short “'+x.tr+'”'})),ans:HBY[v].nm,show:HBY[v].nm}};
  const wordQ=()=>{const [a,t,e]=sh(HW)[0];return{y:'mcq',p:'How do you read this word?',s:H(`It means “${e}”.`),big:a,bw:1,say:a,opts:sh([t,...vary(t).slice(0,C.opts-1)]).map(x=>({k:x,a:x})),ans:t,show:t+' ('+e+')'}};
  const wlisQ=()=>{const ws=sh(HW);return{y:'mcq',p:'Tap the word you hear',lis:ws[0][0],opts:sh(ws.slice(0,C.opts)).map(w=>({k:w[0],a:w[0],ar:1,mute:1})),ans:ws[0][0],show:ws[0][0]}};
  if(C.intro)HAR.forEach(v=>qs.push({y:'intro',har:1,it:v}));
  let mid=[soundQ(),soundQ(),nameQ(),pickQ()];
  if(canHear())mid.push(lisQ(),lisQ());
  mid.push(nameQ(),soundQ(),pickQ());
  if(lv>=1)mid.push(wordQ(),soundQ());
  if(lv>=2){mid.push(wordQ(),pickQ());if(canHear())mid.push(lisQ(),wlisQ())}
  if(lv>=3){mid.push(wordQ(),wordQ());if(canHear())mid.push(wlisQ())}
  if(lv>=4){mid.push(soundQ(),wordQ(),pickQ())}
  if(lv>=2)mid=sh(mid);
  qs.push(...mid);
  const c=cons();qs.push({y:'match',pairs:VS.map(v=>[syl(c,v),sylT(c,v)])});
  return qs;
}

export {vowelQs};
