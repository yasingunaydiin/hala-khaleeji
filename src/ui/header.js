/* Streak and XP in the top bar, and the flag of the dialect being learned (tap it to change dialect). */
import {$} from '../core/dom.js';
import {streakNow} from '../core/progress.js';
import {S} from '../core/store.js';
import {FLAG} from '../data/art.js';
import {DIALECTS,pickable} from '../data/dialects.js';
import {dialSheet} from './dialAsk.js';
import {IC} from './icons.js';

function renderStats(){
  $('#st-streak').innerHTML=IC.fire+streakNow();
  $('#st-xp').innerHTML=IC.star(1)+S.xp+' XP';
  /* only once there is more than one dialect to choose from */
  const f=$('#st-dial'),D=DIALECTS[S.dial];f.hidden=pickable().length<2;
  if(!f.hidden){f.innerHTML=`<svg viewBox="0 0 30 20" aria-hidden="true">${FLAG[S.dial]}</svg>`;f.title=`Learning ${D.nm}. Tap to change`;f.setAttribute('aria-label',`Dialect: ${D.nm}. Change`)}
}
$('#st-dial').addEventListener('click',dialSheet);
document.addEventListener('hala:dialect',renderStats);

export {renderStats};
