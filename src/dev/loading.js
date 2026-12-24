/* The loading screen preview (loading.html, dev server only): #boot with each country's cat, as ui/bootCat.js draws it. */
import '../styles/base.css';
import {CATS,CAT_IDS,catSvg} from '../data/cats.js';
import {petCats} from '../ui/pet.js';
import {bootCatHtml,bootTip} from '../ui/bootCat.js';

let cat='kw',dark=matchMedia('(prefers-color-scheme: dark)').matches;
const $=id=>document.getElementById(id);
function draw(){
  document.documentElement.dataset.theme=dark?'dark':'light';
  $('bar').innerHTML=CAT_IDS.map(k=>`<button type="button" data-cat="${k}" aria-pressed="${k===cat}">${CATS[k].nm}</button>`).join('')+`<button type="button" data-dark aria-pressed="${dark}">Dark mode</button>`;
  const b=$('boot');b.querySelectorAll('.boot-cat,.boot-tip').forEach(x=>x.remove());
  b.insertAdjacentHTML('afterbegin',bootCatHtml(catSvg(cat,'sit',{tail:true,blink:true,meow:true,lick:true})));b.insertAdjacentHTML('beforeend',`<p class="boot-tip">${bootTip()}</p>`);b.classList.add('has-cat');
}
document.addEventListener('click',e=>{
  const c=e.target.closest('button[data-cat]');if(c){cat=c.dataset.cat;draw();return}
  if(e.target.closest('[data-dark]')){dark=!dark;draw()}
});
draw();
petCats((id,p,el)=>catSvg(id,p,{rug:el.dataset.rug,crop:el.dataset.crop}));
