/* Turns a stage into its woven band pattern, and draws diamond ratings. */
import {CM,MOT} from '../data/art.js';
import {UNITS} from '../data/units.js';
import {IC} from './icons.js';

/* each unit starts at a different motif (five on from the unit before), so neighbouring units don't look alike */
const motOf=s=>{const ui=Math.max(0,UNITS.indexOf(s.u));return MOT[(ui*5+s.si)%MOT.length]};
const pat=s=>`url('data:image/svg+xml,${encodeURIComponent(s.mot?CM[s.mot]:motOf(s)(s.u.c))}')`;
const cpat=c=>`url('data:image/svg+xml,${encodeURIComponent(CM[c])}')`;
const stars=n=>`<span class="stars" aria-label="${n} of 3">${[1,2,3].map(i=>IC.dia(i<=n,'#e9a21b')).join('')}</span>`;

export {cpat,pat,stars};
