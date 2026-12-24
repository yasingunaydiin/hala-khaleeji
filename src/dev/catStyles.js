/* The preview page's cat (cats.html, dev only): the app's cat (data/cats.js) on the rug colour being tried. */
import {catSvg,RUGS} from '../data/cats.js';

let rug=null;   /* a rug colour being tried on every cat; null: each country's own */
const setRug=k=>{rug=k};
const draw=(id,p,o)=>catSvg(id,p,typeof o==='object'&&o?o:{rug:o||rug||undefined});
const DESIGNS=[['drawn','Your drawing','',draw]];

export {DESIGNS,RUGS,setRug};
