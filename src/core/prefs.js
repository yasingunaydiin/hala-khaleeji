/* This device's look and sound: light or dark, and whether the sound effects play.
   Kept in the browser only, not with the learner's progress, so a phone and a laptop can differ.
   index.html (and the dialect pages) apply the theme before the page draws, so it never flashes the other one. */
const TK='hala-theme',SK='hala-sfx',MK='hala-mute',XK='hala-mix';
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};

/* 'auto' follows the device; 'light' and 'dark' override it (the colours are in base.css) */
const theme=()=>{const t=get(TK);return t==='light'||t==='dark'?t:'auto'};
function setTheme(t){
  put(TK,t==='light'||t==='dark'?t:null);
  const r=document.documentElement;if(theme()==='auto')delete r.dataset.theme;else r.dataset.theme=theme();
}
/* the oud and loom sounds; the Arabic recordings play either way */
const sfxOn=()=>get(SK)!=='0';
const setSfx=on=>put(SK,on?null:'0');

/* all sound off: the recordings and the effects (the speaker in the lesson bar, or Settings).
   Changing it sends a 'hala:mute' event, so playback can stop and the buttons can redraw. */
const muted=()=>get(MK)==='1';
const setMuted=on=>{put(MK,on?'1':null);try{document.dispatchEvent(new Event('hala:mute'))}catch(e){}};
/* play alongside the learner's own music (Spotify, YouTube Music, a podcast) instead of pausing it.
   Safari (iPhone, iPad, Mac) pauses other audio when a page plays sound unless the page asks for an
   'ambient' audio session; other browsers already mix, so the setting is only offered where it exists.
   Ambient sound follows the iPhone's silent switch, so with this on, silent mode silences the lessons too. */
const CANMIX=typeof navigator!=='undefined'&&'audioSession' in navigator;
const mixOn=()=>get(XK)==='1';
const applyMix=()=>{try{if(CANMIX)navigator.audioSession.type=mixOn()?'ambient':'auto'}catch(e){}};
const setMix=on=>{put(XK,on?'1':null);applyMix()};
applyMix();

export {CANMIX,mixOn,muted,setMix,setMuted,setSfx,setTheme,sfxOn,theme};
