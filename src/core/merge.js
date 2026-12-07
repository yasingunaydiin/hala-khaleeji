/* Merging two copies of saved progress, the parts shared by the app (store.js) and the tools (stats). No other imports, so Node can load it. */
import {dv} from './util.js';
import {okDial} from '../data/dialects.js';

/* best of two copies: the most diamonds per band, the best test score, every loose thread */
const maxMap=(a,b)=>{const o={...(a||{})};for(const k in b||{})o[k]=Math.max(+o[k]||0,+b[k]||0);return o};
/* loose threads: keep every one; if both copies have it, the one further from being re-woven */
const rvMerge=(a,b)=>{const o={...(a||{})};for(const k in b||{}){const x=o[k],y=b[k];o[k]=!x||y.s<x.s||(y.s===x.s&&dv(y.d)<dv(x.d))?y:x}return o};
const recMerge=(a,b)=>({done:maxMap(a&&a.done,b&&b.done),tests:maxMap(a&&a.tests,b&&b.tests),rv:rvMerge(a&&a.rv,b&&b.rv)});
/* a copy of the dialect fields only (dialects/{uid} in the cloud, see session.js), and adding one back into a state */
const dialPart=st=>({dial:st.dial,dlt:+st.dlt||0,dl:st.dl||{}});
const withDial=(st,p)=>{if(!p)return st;const o={...st},b=(+p.dlt||0)>(+st.dlt||0);if(b){o.dial=okDial(p.dial);o.dlt=+p.dlt}
  o.dl={...(st.dl||{})};for(const d in p.dl||{})o.dl[d]=recMerge(o.dl[d],p.dl[d]);return o};

export {dialPart,maxMap,recMerge,rvMerge,withDial};
