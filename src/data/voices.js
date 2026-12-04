/* The recorded voices: a woman and a man for each Gulf country, from Azure's neural voices.
   A voice is named by country and sex, like "kw-m"; recordings live in public/audio/<voice>/.
   tools/make_audio.py records with these names, so keep the two in step. */

const VOICES={
  kw:{loc:'ar-KW',f:'Noura',m:'Fahed'},
  bh:{loc:'ar-BH',f:'Laila',m:'Ali'},
  qa:{loc:'ar-QA',f:'Amal',m:'Moaz'},
  ae:{loc:'ar-AE',f:'Fatima',m:'Hamdan'},
  om:{loc:'ar-OM',f:'Aysha',m:'Abdullah'},
  sa:{loc:'ar-SA',f:'Zariyah',m:'Hamed'},
};
const DEFAULT_VOICE='kw-m';
const okVoice=v=>{const[c,s]=String(v||'').split('-');return VOICES[c]&&(s==='f'||s==='m')?v:DEFAULT_VOICE};

/* Arabic text -> the countries it is typical of. Such text is only recorded in those countries' voices,
   and always plays in one of them. Words tagged with countries, and the forms in "six countries" bands. */
function textCountries(FLAT){
  const m=new Map();
  FLAT.forEach(s=>(s.items||[]).forEach(it=>{
    const cs=it.cs||(it.c?it.c.split(','):[]);if(!cs.length)return;
    const o=m.get(it.ar)||[];cs.forEach(c=>{if(!o.includes(c))o.push(c)});m.set(it.ar,o);
  }));
  return m;
}

export {DEFAULT_VOICE,VOICES,okVoice,textCountries};
