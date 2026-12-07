/* The Gulf dialects a learner can take the course in (see plans/country-dialects.md).
   Kuwaiti is the course as written. Progress is kept per dialect, except in shared units
   (shared:1 in units.js: the alphabet and reading), which are the same in every dialect.
   ready: the dialect has its own words and can be chosen on the live site. Until then it is only
   offered on the dev server, where its lessons fall back to the Kuwaiti words. */
const DIALECTS={
  kw:{nm:'Kuwaiti',land:'Kuwait',ready:1},
  bh:{nm:'Bahraini',land:'Bahrain'},
  qa:{nm:'Qatari',land:'Qatar'},
  ae:{nm:'Emirati',land:'UAE'},
  om:{nm:'Omani',land:'Oman'},
  sa:{nm:'Saudi (Najdi)',land:'Saudi Arabia'},
};
const BASE='kw';
const DEV=(()=>{try{return!!import.meta.env.DEV}catch(e){return false}})();
const okDial=d=>DIALECTS[d]?d:BASE;
/* the dialects learners can pick: the ready ones, or all of them on the dev server */
const pickable=()=>Object.keys(DIALECTS).filter(d=>DEV||DIALECTS[d].ready);

export {BASE,DIALECTS,okDial,pickable};
