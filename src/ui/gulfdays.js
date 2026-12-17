/* "Coming up" in the admin tab: the special days of the next year in the Gulf (src/data/gulfdays.js), soonest
   first, so there is time to make a post. Islamic dates are found by walking the days ahead through the
   browser's Umm al-Qura calendar; they are marked as estimates, since the moon can move them by a day. */
import {FLAG} from '../data/art.js';
import {DIALECTS} from '../data/dialects.js';
import {EVENTS,HIJRI,YEARLY} from '../data/gulfdays.js';

const DAY=864e5,AHEAD=370,FIRST=8;
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const midnight=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const ymd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
let HIJ=null;
try{HIJ=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'});if(HIJ.resolvedOptions().calendar!=='islamic-umalqura')HIJ=null}catch(e){HIJ=null}
const hijri=d=>{const p=HIJ.formatToParts(d),g=t=>+p.find(x=>x.type===t).value;return[g('month'),g('day')]};

/* every special day from yesterday (so a two-day one still shows on its second day) to a year ahead */
function upcoming(now=new Date()){
  const t0=midnight(now),from=new Date(t0-DAY),to=new Date(+t0+AHEAD*DAY),out=[];
  const add=(start,end,name,c,idea,est)=>{if(end>=t0&&start<=to)out.push({start,end,name,c,idea,est})};
  for(const y of [t0.getFullYear(),t0.getFullYear()+1])
    for(const[m,d,len,name,c,idea]of YEARLY){const s=new Date(y,m-1,d);add(s,new Date(+s+(len-1)*DAY),name,c,idea,false)}
  for(const[a,b,name,c,idea]of EVENTS)add(ymd(a),ymd(b),name,c,idea,false);
  if(HIJ){const want=new Map(HIJRI.map(h=>[h[0]+'-'+h[1],h]));
    for(let d=new Date(from);d<=to;d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)){
      const h=want.get(hijri(d).join('-'));if(h)add(d,d,h[2],h[3],h[4],true)}}
  return out.sort((a,b)=>a.start-b.start||a.name.localeCompare(b.name));
}

const when=(e,t0)=>{
  if(e.start<=t0&&e.end>=t0)return'Today';
  const n=Math.round((e.start-t0)/DAY);
  return n===1?'Tomorrow':n<14?`In ${n} days`:n<60?`In ${Math.round(n/7)} weeks`:`In ${Math.round(n/30.4)} months`;
};
const where=c=>c.includes('all')?'<span class="gdall">All Gulf</span>':c.map(k=>`<svg viewBox="0 0 30 20" role="img" aria-label="${esc(DIALECTS[k].land)}"><title>${esc(DIALECTS[k].land)}</title>${FLAG[k]}</svg>`).join('');
const span=e=>{const f=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});return+e.end===+e.start?'':`${f(e.start)} to ${f(e.end)}`};

function item(e,t0){
  const now=e.start<=t0&&e.end>=t0,soon=!now&&e.start-t0<=7*DAY;
  return`<li class="gd${now?' gd-now':soon?' gd-soon':''}"><span class="gdd"><b>${e.start.getDate()}</b><small>${e.start.toLocaleDateString('en-GB',{month:'short'})}</small></span>
    <span class="gdt"><b>${esc(e.name)}</b><span class="gdm"><i>${when(e,t0)}</i>${where(e.c)}${span(e)?`<small>${span(e)}</small>`:''}${e.est?'<small title="Set by the moon: can move by a day">≈ moon</small>':''}</span>
    <small class="gdi">${esc(e.idea)}</small></span></li>`;
}

let all=false;
function gulfDays(){
  const t0=midnight(new Date()),L=upcoming(),shown=all?L:L.slice(0,FIRST);
  return`<section class="psec gdays" id="p-gdays"><h2>Coming up</h2><p class="sub2">Special days in the Gulf, for posts and reels. Post a day or two before. Dates marked ≈ follow the moon and can move by a day.</p>
    ${L.length?`<ul class="gdl">${shown.map(e=>item(e,t0)).join('')}</ul>`:'<p class="meta">Nothing in the next year.</p>'}
    ${L.length>FIRST?`<button class="btn ghost gdmore" type="button" data-gdall>${all?'Show fewer':`Show the whole year (${L.length})`}</button>`:''}
  </section>`;
}
document.addEventListener('click',e=>{
  if(!e.target.closest('#p-gdays [data-gdall]'))return;
  all=!all;const s=document.getElementById('p-gdays');if(s)s.outerHTML=gulfDays();
  const b=document.querySelector('#p-gdays [data-gdall]');b&&b.focus({preventScroll:true});
});

export {gulfDays,upcoming};
