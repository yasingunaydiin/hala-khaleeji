/* Which Gulf cat keeps a learner company. For now it is their dialect's cat (Kuwait's before they pick one);
   a cat the learner chooses for themselves would be read here first, so every screen follows it. */
import {CATS,catSvg} from '../data/cats.js';
import {petCats} from './pet.js';
import {S} from '../core/store.js';

const myCat=()=>CATS[S.dial]&&S.dlt?S.dial:'kw';
const myCatSvg=(pose,o)=>catSvg(myCat(),pose,o);

petCats((id,p,el)=>catSvg(id,p,{rug:el.dataset.rug,crop:el.dataset.crop}));   /* the easter egg: stroke any cat and it purrs; it keeps its rug and crop */

export {myCat,myCatSvg};
