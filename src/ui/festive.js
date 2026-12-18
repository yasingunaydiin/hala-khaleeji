/* Special days: on the Gulf's big celebrations (src/data/festive.js) the app dresses up for the day. The sadu
   stripe under the top bar is woven in the day's colours, a slim banner above the homepage and the Learn page
   teaches the day's greeting, and on joyful days a burst of confetti falls once per browser.
   Preview any day, on any date: ?fest=<key> in the address (?fest=qa, ?fest=ramadan…); ?fest=off turns it off. */
import {track} from '../core/analytics.js';
import {DAYS} from '../data/festive.js';

const sadu=(bg,fg,acc,vertical)=>`url("data:image/svg+xml,${encodeURIComponent(vertical
  ?`<svg xmlns='http://www.w3.org/2000/svg' width='14' height='28'><rect width='14' height='28' fill='${bg}'/>`+
   `<path d='M7 1L13 7L7 13L1 7ZM7 15L13 21L7 27L1 21Z' fill='${fg}'/><path d='M7 4L10 7L7 10L4 7ZM7 18L10 21L7 24L4 21Z' fill='${bg}'/>`+
   `<circle cx='7' cy='14' r='1.6' fill='${acc}'/><circle cx='7' cy='0' r='1.6' fill='${acc}'/><circle cx='7' cy='28' r='1.6' fill='${acc}'/></svg>`
  :`<svg xmlns='http://www.w3.org/2000/svg' width='28' height='14'><rect width='28' height='14' fill='${bg}'/>`+
   `<path d='M7 1L13 7L7 13L1 7ZM21 1L27 7L21 13L15 7Z' fill='${fg}'/><path d='M7 4L10 7L7 10L4 7ZM21 4L24 7L21 10L18 7Z' fill='${bg}'/>`+
   `<circle cx='14' cy='7' r='1.6' fill='${acc}'/><circle cx='0' cy='7' r='1.6' fill='${acc}'/><circle cx='28' cy='7' r='1.6' fill='${acc}'/></svg>`)}")`;

/* the Islamic date of a day, from the browser's Umm al-Qura calendar (none where the browser lacks it) */
let HIJ=null;
try{HIJ=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric'});if(HIJ.resolvedOptions().calendar!=='islamic-umalqura')HIJ=null}catch(e){HIJ=null}
const hijri=d=>{const p=HIJ.formatToParts(d),g=t=>+p.find(x=>x.type===t).value;return g('month')+'-'+g('day')};

function isToday(D,n){
  const t0=new Date(n.getFullYear(),n.getMonth(),n.getDate());
  if(D.date){const[m,d,len]=D.date,s=new Date(n.getFullYear(),m-1,d);return t0>=s&&t0<new Date(s.getFullYear(),s.getMonth(),s.getDate()+len)}
  if(D.hijri&&HIJ){const[m,d,len,early]=D.hijri;   /* one of the day's days, or up to `early` days before it */
    for(let k=-early;k<len;k++)if(hijri(new Date(t0.getFullYear(),t0.getMonth(),t0.getDate()-k))===m+'-'+d)return true}
  return false;
}
/* which day it is today, if any: the first in DAYS that matches */
function today(){
  const q=new URLSearchParams(location.search).get('fest');
  if(q==='off')return null;
  if(q&&DAYS[q])return q;
  const n=new Date();
  for(const k in DAYS)if(isToday(DAYS[k],n))return k;
  return null;
}
const key=today(),D=key&&DAYS[key];
const KEY=new Date().getFullYear()+'-'+key;
const PREVIEW=!!new URLSearchParams(location.search).get('fest');
const seen=k=>{try{return localStorage.getItem('hala-fest-'+k)==='1'}catch(e){return false}};
const mark=k=>{try{localStorage.setItem('hala-fest-'+k,'1')}catch(e){}};
const arabic=s=>s.replace(/[\u0600-\u06FF]+(?:\s+[\u0600-\u06FF]+)*/g,'<span class="ar" lang="ar" dir="rtl">$&</span>');

/* the art along the banner's left edge */
function edge(){
  const svg=body=>`<svg class="fest-band" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
  switch(D.edge){
    case 'serr':{const step=100/D.points;   /* the white points of Qatar's and Bahrain's flags, facing in */
      return svg(`<polygon fill="${D.fg}" points="0,0 ${Array.from({length:D.points},(_,i)=>`45,${i*step} 100,${(i+.5)*step} 45,${(i+1)*step}`).join(' ')} 0,100"/>`)}
    case 'kw':return svg('<rect width="100" height="34" fill="#007a3d"/><rect y="33" width="100" height="34" fill="#fff"/><rect y="66" width="100" height="34" fill="#ce1126"/><polygon points="0,0 55,33 55,67 0,100" fill="#1d1512"/>');
    case 'ae':return svg('<rect width="100" height="34" fill="#00732f"/><rect y="33" width="100" height="34" fill="#fff"/><rect y="66" width="100" height="34" fill="#1d1512"/><rect width="42" height="100" fill="#ef3340"/>');
    case 'om':return svg('<rect width="100" height="34" fill="#fff"/><rect y="33" width="100" height="34" fill="#c8102e"/><rect y="66" width="100" height="34" fill="#008000"/><rect width="42" height="100" fill="#c8102e"/>');
    case 'plain':return svg(`<rect width="62" height="100" fill="${D.fg}"/><rect x="72" width="6" height="100" fill="${D.fg}" opacity=".5"/>`);
    case 'crescent':return `<span class="fest-band fest-night" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M25 6a14 14 0 1 0 9 24A12 12 0 1 1 25 6Z" fill="${D.acc}"/><path d="M31 9l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3Z" fill="${D.fg}"/></svg></span>`;
    default:return '<span class="fest-band fest-woven" aria-hidden="true"></span>';   /* its pattern is set in card() */
  }
}

let el=null;
function card(){
  const c=document.createElement('section');
  c.className='fest';c.setAttribute('aria-label',D.en);
  c.style.cssText=`--fb:${D.bg};--ff:${D.fg};--fa:${D.acc}`;
  c.innerHTML=`${edge()}
<div class="fest-tx">
  <p class="fest-ar ar" lang="ar" dir="rtl">${D.ar}</p>
  <div class="fest-m">
    <p class="fest-k">${D.kick}</p>
    <p class="fest-en">${D.en}</p>
    <p class="fest-tr">${D.tr}</p>
  </div>
  <div class="fest-s">
    <p class="fest-w">${D.wl||(D.date?'Today’s word':'Say it back')}: <span class="ar" lang="ar" dir="rtl">${D.word[0]}</span> (<span class="nw">${D.word[1]}</span>)${D.word[2]?', '+arabic(D.word[2]):''}</p>
    ${D.also?`<p class="fest-also">${arabic(D.also)}</p>`:''}
  </div>
</div>
<button class="fest-x" type="button" aria-label="Close">×</button>`;
  const w=c.querySelector('.fest-woven');if(w)w.style.backgroundImage=sadu(D.bg,D.fg,D.acc,true);
  c.querySelector('.fest-x').addEventListener('click',()=>{mark(KEY+'-closed');c.hidden=true;track('fest_close',{day:key})});
  return c;
}

/* confetti in the day's colours: small diamonds falling once, then gone (none on calm days) */
function confetti(){
  if(!D.cf||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const box=document.createElement('div');box.className='fest-cf';box.setAttribute('aria-hidden','true');
  for(let i=0;i<70;i++){
    const p=document.createElement('i');
    p.style.cssText=`left:${Math.random()*100}%;background:${D.cf[i%D.cf.length]};animation-delay:${(Math.random()*.9).toFixed(2)}s;`+
      `animation-duration:${(2.4+Math.random()*1.6).toFixed(2)}s;--dx:${(Math.random()*160-80).toFixed(0)}px;--r:${(Math.random()*720-360).toFixed(0)}deg;--s:${(.6+Math.random()*.8).toFixed(2)}`;
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(()=>box.remove(),5200);
}

/* the stripe in the day's colours, when the app starts */
function startFestive(){
  if(!D)return;
  document.documentElement.style.setProperty('--sadu',sadu(D.bg,D.fg,D.acc));
  document.documentElement.dataset.fest=key;
}

/* show: whether the current page is one that shows the banner (homepage or Learn). A preview (?fest=)
   always shows it and its confetti; otherwise × hides it for the day and the confetti falls once */
let rained=false;
function festive(show){
  if(!D)return;
  const closed=!PREVIEW&&seen(KEY+'-closed');
  if(show&&!el&&!closed){el=card();document.getElementById('boot').after(el)}
  if(el)el.hidden=!show||closed;
  if(show&&!rained&&(PREVIEW||!seen(KEY+'-confetti'))){rained=true;mark(KEY+'-confetti');confetti()}
}

export {festive,startFestive};
