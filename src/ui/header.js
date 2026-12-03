/* Streak and XP in the top bar. */
import {$} from '../core/dom.js';
import {streakNow} from '../core/progress.js';
import {S} from '../core/store.js';
import {IC} from './icons.js';

function renderStats(){
  $('#st-streak').innerHTML=IC.fire+streakNow();
  $('#st-xp').innerHTML=IC.star(1)+S.xp+' XP';
}

export {renderStats};
