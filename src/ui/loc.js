/* A small label for words that are typical of one or a few Gulf countries: their flags and where they are heard. */
import {FLAG} from '../data/art.js';

const NAME={kw:'Kuwait',bh:'Bahrain',qa:'Qatar',ae:'the UAE',om:'Oman',sa:'Saudi Arabia'};
const list=xs=>xs.length<2?xs[0]:xs.slice(0,-1).join(', ')+' and '+xs[xs.length-1];
/* rg: the region, when the word belongs to a region and not the whole country (“Typical in Saudi Arabia (Najd)”) */
const locTag=(c,rg)=>{
  if(!c)return'';
  const cs=c.split(',');
  return`<p class="loc"><span class="locf">${cs.map(k=>`<svg viewBox="0 0 30 20" aria-hidden="true">${FLAG[k]}</svg>`).join('')}</span>Typical in ${list(cs.map(k=>NAME[k]))}${rg?` (${rg})`:''}</p>`;
};

export {locTag};
