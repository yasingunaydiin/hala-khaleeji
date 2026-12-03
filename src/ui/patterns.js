/* Turns a stage into its woven band pattern, and draws diamond ratings. */
import {CM,MOT} from '../data/art.js';
import {IC} from './icons.js';

const pat=s=>`url('data:image/svg+xml,${encodeURIComponent(s.mot?CM[s.mot]:MOT[s.si%4](s.u.c))}')`;
const cpat=c=>`url('data:image/svg+xml,${encodeURIComponent(CM[c])}')`;
const stars=n=>`<span class="stars" aria-label="${n} of 3">${[1,2,3].map(i=>IC.dia(i<=n,'#e9a21b')).join('')}</span>`;

export {cpat,pat,stars};
