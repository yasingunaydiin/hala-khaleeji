/* Cookie consent for Google Analytics. Analytics starts only after "Accept";
   "Decline" (or changing your mind later) keeps it off and removes its cookies.
   Sign-in and saved progress use storage the app needs to work, so they don't ask. */
const CK='hala-consent';
let fns=[];
const consent=()=>{try{return localStorage.getItem(CK)||''}catch(e){return''}};
/* run fn now if analytics is allowed, or as soon as it is */
const whenConsent=fn=>{if(consent()==='yes')fn();else fns.push(fn)};
const offFns=[];
const onWithdraw=fn=>offFns.push(fn);
function setConsent(v){
  const was=consent();try{localStorage.setItem(CK,v)}catch(e){}
  if(v==='yes'&&was!=='yes'){const f=fns;fns=[];f.forEach(x=>x())}
  if(v==='no'){offFns.forEach(x=>x());
    /* remove Google Analytics cookies on this domain and its parent */
    const host=location.hostname,doms=['',host,'.'+host.split('.').slice(-2).join('.')];
    for(const c of document.cookie.split(';')){const n=c.split('=')[0].trim();
      if(/^_ga|^_gid$|^_gat/.test(n))for(const d of doms)document.cookie=`${n}=; Max-Age=0; path=/${d?'; domain='+d:''}`}}
}

export {consent,onWithdraw,setConsent,whenConsent};
