/* This device's look and sound: light or dark, and whether the sound effects play.
   Kept in the browser only, not with the learner's progress, so a phone and a laptop can differ.
   index.html (and the dialect pages) apply the theme before the page draws, so it never flashes the other one. */
const TK='hala-theme',SK='hala-sfx';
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

export {setSfx,setTheme,sfxOn,theme};
