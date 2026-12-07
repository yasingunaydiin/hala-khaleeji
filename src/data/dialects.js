/* The Gulf dialects a learner can take the course in (see plans/country-dialects.md).
   There is no standard dialect: every learner chooses one (src/ui/dialAsk.js).
   Progress is kept per dialect, except in shared units (shared:1 in units.js: the alphabet and reading),
   which are the same in every dialect. Each dialect's own words are written over time; until a band
   has them, it shows the course's current words.
   BASE only says where progress is stored: its progress sits in the fields all progress used before
   dialects existed (see store.js), so nobody's saved progress had to move. It is not a default for learners. */
const DIALECTS={
  kw:{nm:'Kuwaiti',land:'Kuwait'},
  bh:{nm:'Bahraini',land:'Bahrain'},
  qa:{nm:'Qatari',land:'Qatar'},
  ae:{nm:'Emirati',land:'UAE'},
  om:{nm:'Omani',land:'Oman'},
  sa:{nm:'Saudi (Najdi)',land:'Saudi Arabia'},
};
const BASE='kw';
const okDial=d=>DIALECTS[d]?d:BASE;
const pickable=()=>Object.keys(DIALECTS);

export {BASE,DIALECTS,okDial,pickable};
