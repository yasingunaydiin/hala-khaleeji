/* Reset progress (asks twice). */
import {$} from '../core/dom.js';
import {blank,save,setS} from '../core/store.js';
import {render} from './router.js';

let armed=0;
const wipe=b=>{
  if(!armed){armed=1;b.textContent='Tap again to erase everything';b.classList.add('red');setTimeout(()=>{armed=0;b.textContent='Reset progress';b.classList.remove('red')},4000);return}
  setS(blank());save();armed=0;b.textContent='Reset progress';b.classList.remove('red');location.hash='#learn';render();
};
$('#reset').addEventListener('click',e=>wipe(e.currentTarget));

export {wipe};
