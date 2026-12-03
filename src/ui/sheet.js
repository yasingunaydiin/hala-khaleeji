/* The bottom sheet used for every pop-up. */
import {say} from '../core/audio.js';
import {$} from '../core/dom.js';

const shbg=$('#shbg'),sheet=$('#sheet');
/* while a sheet is open only the sheet scrolls, not the page behind it */
const openSheet=h=>{sheet.innerHTML=h;shbg.hidden=false;document.documentElement.classList.add('slock');const b=sheet.querySelector('button');b&&b.focus()};
const closeSheet=()=>{shbg.hidden=true;document.documentElement.classList.remove('slock')};
document.addEventListener('click',e=>{
  if(e.target.closest('[data-close]')||e.target===shbg){closeSheet();return}
  const sp=e.target.closest('#sheet [data-say]');if(sp)say(sp.dataset.say);
});
/* Escape closes an open sheet before anything else (such as a lesson) sees the key */
addEventListener('keydown',e=>{if(!shbg.hidden&&e.key==='Escape'){e.stopPropagation();closeSheet()}},true);

export {closeSheet,openSheet,shbg,sheet};
