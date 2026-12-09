/* Short ways to write course content. One line per entry, fields split by “;”.
   V  words and phrases:   arabic;transliteration;english;note;countries (note and countries optional)
                           countries: where the word is typical, e.g. kw or kw,bh (shown as a small flag);
                           a region can follow a colon when the word is regional, not national: sa:Najd, bh,sa:the Eastern Province;
                           in a country band (mot) words get that country unless marked - for “used everywhere”
   C  chat turns:          they say (arabic);transliteration;english;you answer (arabic);transliteration
   S  situations:          what is happening;the arabic you would say (must be one of the band's items)
   Q  questions:           message to read (optional);question;right answer;wrong;wrong;wrong
   P  a reading passage:   arabic;transliteration;english, one line per sentence
   X  one word, six countries: english|kw:arabic:translit|bh:…|qa:…|ae:…|om:…|sa:… (a whole phrase works too)
   T  a conversation to listen to:   speaker (A or B);arabic;transliteration;english, one line per turn
                           the band's who:'kw-m,ae-f' says whose voice A and B have (see voices.js)
   F  fill the gap:        arabic with ___ for the gap;right word;wrong words split by ,;transliteration;english
                           (transliteration and english are for the whole sentence)
   D  a dialect's own lines (src/data/dialects/), each keyed by the line as the course has it:
        course arabic;dialect arabic;transliteration;note (note optional: replaces a word's note)
        a fill-the-gap line:  course sentence in full;dialect sentence with ___;right word;wrong words split by ,;transliteration */
const rows=s=>s.trim().split('\n').map(r=>r.split(';').map(x=>x.trim()));
const CODES=/^(-|(kw|bh|qa|ae|om|sa)(,(kw|bh|qa|ae|om|sa))*)$/;
const V=s=>rows(s).map(r=>{const[ar,tr,en,note,cr]=r,[c,rg]=(cr||'').split(':').map(x=>x.trim());
  if(r.length>5||(c&&!CODES.test(c))||(cr&&cr.includes(':')&&(!rg||c==='-')))throw new Error(`Word line has a stray “;” or unknown country: ${r.join(';')}`);
  return{ar,tr,en,note:note||'',c:c||'',rg:rg||''}});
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

const D=s=>{const m=new Map();if(!s.trim())return m;
  rows(s).forEach(r=>{const k=r[0];if(m.has(k))throw new Error(`Dialect line listed twice: ${k}`);
    if(r[1]&&r[1].includes('___')){const[,s0,ans,wr,tr]=r;const wrong=(wr||'').split(',').map(x=>x.trim()).filter(Boolean);
      if(!ans||wrong.length<2||wrong.includes(ans))throw new Error(`Dialect fill line needs a right word and two or more wrong ones: ${r.join(';')}`);
      m.set(k,{s:s0,ans,wrong,tr:tr||'',full:s0.replace('___',ans)})}
    else{if(r.length<3||r.length>4||!r[1])throw new Error(`Dialect line needs course;dialect;transliteration: ${r.join(';')}`);m.set(k,{ar:r[1],tr:r[2],note:r[3]})}});
  return m};

export {C,D,F,P,Q,S,T,V,X};
