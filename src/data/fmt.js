/* Short ways to write course content. One line per entry, fields split by “;”.
   V  words and phrases:   arabic;transliteration;english;note;countries (note and countries optional)
                           countries: where the word is typical, e.g. kw or kw,bh (shown as a small flag);
                           in a country band (mot) words get that country unless marked - for “used everywhere”
   C  chat turns:          they say (arabic);transliteration;english;you answer (arabic);transliteration
   S  situations:          what is happening;the arabic you would say (must be one of the band's items)
   Q  questions:           message to read (optional);question;right answer;wrong;wrong;wrong
   P  a reading passage:   arabic;transliteration;english, one line per sentence
   X  one word, six countries: english|kw:arabic:translit|bh:…|qa:…|ae:…|om:…|sa:… (a whole phrase works too)
   T  a conversation to listen to:   speaker (A or B);arabic;transliteration;english, one line per turn
                           the band's who:'kw-m,ae-f' says whose voice A and B have (see voices.js)
   F  fill the gap:        arabic with ___ for the gap;right word;wrong words split by ,;transliteration;english
                           (transliteration and english are for the whole sentence) */
const rows=s=>s.trim().split('\n').map(r=>r.split(';').map(x=>x.trim()));
const CODES=/^(-|(kw|bh|qa|ae|om|sa)(,(kw|bh|qa|ae|om|sa))*)$/;
const V=s=>rows(s).map(r=>{const[ar,tr,en,note,c]=r;
  if(r.length>5||(c&&!CODES.test(c)))throw new Error(`Word line has a stray “;” or unknown country: ${r.join(';')}`);
  return{ar,tr,en,note:note||'',c:c||''}});
const C=s=>rows(s).map(([ar,tr,en,rar,rtr])=>({them:{ar,tr,en},you:{ar:rar,tr:rtr}}));
const S=s=>rows(s).map(([p,ans])=>({p,ans}));
const Q=s=>rows(s).map(([msg,p,ans,...wrong])=>({msg,p,ans,wrong}));
const P=s=>rows(s);
const X=s=>s.trim().split('\n').map(r=>{const[en,...cs]=r.split('|').map(x=>x.trim());
  return{en,forms:Object.fromEntries(cs.map(c=>{const[k,ar,tr]=c.split(':');return[k,{ar,tr}]}))}});

const T=s=>rows(s).map(([sp,ar,tr,en])=>{if(sp!=='A'&&sp!=='B')throw new Error(`Talk line must start with A or B: ${sp};${ar}`);return{sp,ar,tr,en}});
const F=s=>rows(s).map(([s0,ans,wr,tr,en])=>{
  if(!s0.includes('___'))throw new Error(`Fill line has no ___ gap: ${s0}`);
  const wrong=wr.split(',').map(x=>x.trim()).filter(Boolean);
  if(wrong.length<2||wrong.includes(ans))throw new Error(`Fill line needs two or more wrong words, none the same as the answer: ${s0}`);
  return{s:s0,ans,wrong,tr,en,full:s0.replace('___',ans)}});

export {C,F,P,Q,S,T,V,X};
