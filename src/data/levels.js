/* The language levels, from first letters to advanced. A level with no units yet shows as "Coming soon".
   Units say which level they belong to with lv:'A1' and so on in units.js (no lv means A0). */
const LEVELS=[
  {id:'A0',nm:'Beginner',d:'The alphabet, reading, and your first Gulf words and phrases.'},
  {id:'A1',nm:'Elementary',d:'Talk about yourself, your family, food and getting around.'},
  {id:'A2',nm:'Pre-intermediate',d:'Shopping, time, the weather, everyday plans and your day.'},
  {id:'B1',nm:'Intermediate',d:'Tell stories, give opinions and handle everyday problems.'},
  {id:'B2',nm:'Upper intermediate',d:'Follow real conversations; discuss news, culture and work.'},
  {id:'C1',nm:'Advanced',d:'Understand native speakers at natural speed.'},
  {id:'C2',nm:'Proficient',d:'Near-native Khaleeji, idioms and all.'},
];
const LVBY=Object.fromEntries(LEVELS.map(l=>[l.id,l]));
const PASS=80;   /* percent needed to pass a unit test or a jump test */

/* letter practice: the highest level a letter can reach */
const LMAX=5;

export {LEVELS,LMAX,LVBY,PASS};
