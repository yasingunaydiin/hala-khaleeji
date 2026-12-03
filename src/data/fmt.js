/* Short ways to write course content. One line per entry, fields split by “;”.
   V  words and phrases:   arabic;transliteration;english;note;countries (note and countries optional)
                           countries: where the word is typical, e.g. kw or kw,bh (shown as a small flag);
                           in a country band (mot) words get that country unless marked - for “used everywhere”
   C  chat turns:          they say (arabic);transliteration;english;you answer (arabic);transliteration
   S  situations:          what is happening;the arabic you would say (must be one of the band's items)
   Q  questions:           message to read (optional);question;right answer;wrong;wrong;wrong
   P  a reading passage:   arabic;transliteration;english, one line per sentence
   X  one word, six countries: english|kw:arabic:translit|bh:…|qa:…|ae:…|om:…|sa:… */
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

export {C,P,Q,S,V,X};
